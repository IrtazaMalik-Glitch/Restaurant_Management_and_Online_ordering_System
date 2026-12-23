// Tests for utils/sendWhatsApp.js (no real message is sent: fetch is replaced by a fake)
const test = require("node:test");
const assert = require("node:assert");
const { normalizePhone, buildOrderMessage, buildOwnerMessage, sendOrderWhatsApp, sendOwnerWhatsApp, notifyCustomerWhatsApp } = require("../utils/sendWhatsApp");

const order = {
  orderId: "ORD-20261224-123456",
  customerName: "Ali Khan",
  phone: "0328-5580982",
  address: "House 5, Street 2, Lahore",
  items: [
    { name: "Chicken Biryani", price: 550, quantity: 2 },
    { name: "Fresh Lemonade", price: 250, quantity: 1 },
  ],
  subtotal: 1350,
  deliveryFee: 150,
  totalAmount: 1500,
};

// Run a function with temporary environment variables and a fake fetch
const withFakeFetch = async (env, fakeFetch, run) => {
  const oldEnv = {};
  for (const key of Object.keys(env)) { oldEnv[key] = process.env[key]; if (env[key] === undefined) delete process.env[key]; else process.env[key] = env[key]; }
  const oldFetch = global.fetch;
  global.fetch = fakeFetch;
  try { await run(); } finally {
    global.fetch = oldFetch;
    for (const key of Object.keys(oldEnv)) { if (oldEnv[key] === undefined) delete process.env[key]; else process.env[key] = oldEnv[key]; }
  }
};

test("phone numbers are converted to international format", () => {
  assert.strictEqual(normalizePhone("0328-5580982", "92"), "+923285580982");
  assert.strictEqual(normalizePhone("03285580982", "92"), "+923285580982");
  assert.strictEqual(normalizePhone("923285580982", "92"), "+923285580982");
  assert.strictEqual(normalizePhone("+92 328 5580982", "92"), "+923285580982");
  assert.strictEqual(normalizePhone("00923285580982", "92"), "+923285580982");
  assert.strictEqual(normalizePhone("+44 7700 900123", "92"), "+447700900123");
  assert.strictEqual(normalizePhone("123", "92"), null);
  assert.strictEqual(normalizePhone("", "92"), null);
  assert.strictEqual(normalizePhone("abc", "92"), null);
});

test("message contains the order details", () => {
  const text = buildOrderMessage(order, "placed");
  for (const part of ["Spice Garden", "Ali Khan", "ORD-20261224-123456", "2 x Chicken Biryani", "Rs. 1,100", "1 x Fresh Lemonade", "Rs. 1,500", "House 5, Street 2, Lahore", "received your order"]) {
    assert.ok(text.includes(part), "missing: " + part);
  }
  assert.ok(buildOrderMessage(order, "delivered").includes("delivered"));
  assert.ok(buildOrderMessage(order, "cancelled").includes("cancelled"));
  assert.ok(buildOrderMessage({ ...order, deliveryFee: 0 }, "placed").includes("Delivery: FREE"));
});

test("nothing is sent when Twilio is not configured", async () => {
  let calls = 0;
  await withFakeFetch({ TWILIO_ACCOUNT_SID: undefined, TWILIO_AUTH_TOKEN: undefined, TWILIO_WHATSAPP_FROM: undefined }, async () => { calls++; }, async () => {
    const sent = await sendOrderWhatsApp(order, "placed");
    assert.strictEqual(sent, false);
  });
  assert.strictEqual(calls, 0);
});

test("a correct request is sent to Twilio when configured", async () => {
  const requests = [];
  const fake = async (url, options) => { requests.push({ url, options }); return { ok: true, status: 201, text: async () => "" }; };
  await withFakeFetch({ TWILIO_ACCOUNT_SID: "ACtest123", TWILIO_AUTH_TOKEN: "secret", TWILIO_WHATSAPP_FROM: "+14155238886", DEFAULT_COUNTRY_CODE: "92" }, fake, async () => {
    const sent = await sendOrderWhatsApp(order, "confirmed");
    assert.strictEqual(sent, true);
  });
  assert.strictEqual(requests.length, 1);
  const { url, options } = requests[0];
  assert.strictEqual(url, "https://api.twilio.com/2010-04-01/Accounts/ACtest123/Messages.json");
  assert.strictEqual(options.method, "POST");
  assert.strictEqual(options.headers.Authorization, "Basic " + Buffer.from("ACtest123:secret").toString("base64"));
  const body = new URLSearchParams(options.body);
  assert.strictEqual(body.get("To"), "whatsapp:+923285580982");
  assert.strictEqual(body.get("From"), "whatsapp:+14155238886");
  assert.ok(body.get("Body").includes("ORD-20261224-123456"));
  assert.ok(body.get("Body").includes("confirmed"));
});

test("a failing network or Twilio error never throws", async () => {
  const env = { TWILIO_ACCOUNT_SID: "ACtest123", TWILIO_AUTH_TOKEN: "secret", TWILIO_WHATSAPP_FROM: "whatsapp:+14155238886" };
  await withFakeFetch(env, async () => { throw new Error("network down"); }, async () => {
    assert.strictEqual(await sendOrderWhatsApp(order, "placed"), false);
  });
  await withFakeFetch(env, async () => ({ ok: false, status: 400, text: async () => "invalid number" }), async () => {
    assert.strictEqual(await sendOrderWhatsApp(order, "placed"), false);
  });
  // an unusable phone number is skipped without calling Twilio
  let calls = 0;
  await withFakeFetch(env, async () => { calls++; return { ok: true }; }, async () => {
    assert.strictEqual(await sendOrderWhatsApp({ ...order, phone: "12" }, "placed"), false);
  });
  assert.strictEqual(calls, 0);
});

// ---------- messages to the OWNER (new orders) ----------
const TWILIO = { TWILIO_ACCOUNT_SID: "ACtest123", TWILIO_AUTH_TOKEN: "secret", TWILIO_WHATSAPP_FROM: "whatsapp:+14155238886", DEFAULT_COUNTRY_CODE: "92" };
const okFetch = (requests) => async (url, options) => { requests.push({ url, options }); return { ok: true, status: 201, text: async () => "" }; };

test("the owner message shows who ordered what and where", () => {
  const text = buildOwnerMessage({ ...order, instructions: "Less spicy" });
  for (const part of ["New order", "ORD-20261224-123456", "Ali Khan", "0328-5580982", "House 5, Street 2, Lahore", "Less spicy", "2 x Chicken Biryani", "Rs. 1,500", "confirm"]) {
    assert.ok(text.includes(part), "missing: " + part);
  }
  assert.ok(!buildOwnerMessage(order).includes("Instructions"), "no instructions line when there are none");
});

test("a new order is sent to the Contact page number by default", async () => {
  const requests = [];
  await withFakeFetch({ ...TWILIO, RESTAURANT_WHATSAPP: undefined }, okFetch(requests), async () => {
    assert.strictEqual(await sendOwnerWhatsApp(order), true);
  });
  assert.strictEqual(requests.length, 1);
  const body = new URLSearchParams(requests[0].options.body);
  assert.strictEqual(body.get("To"), "whatsapp:+923285580982"); // 0328-5580982 from the Contact page
  assert.ok(body.get("Body").includes("New order"));
  assert.ok(body.get("Body").includes("Ali Khan"));
});

test("the owner number can be changed with RESTAURANT_WHATSAPP", async () => {
  const requests = [];
  await withFakeFetch({ ...TWILIO, RESTAURANT_WHATSAPP: "0300-1112223" }, okFetch(requests), async () => { await sendOwnerWhatsApp(order); });
  assert.strictEqual(new URLSearchParams(requests[0].options.body).get("To"), "whatsapp:+923001112223");
});

test("the customer is only messaged when WHATSAPP_NOTIFY_CUSTOMER is true", async () => {
  const off = [];
  await withFakeFetch({ ...TWILIO, WHATSAPP_NOTIFY_CUSTOMER: undefined }, okFetch(off), async () => {
    assert.strictEqual(await notifyCustomerWhatsApp(order, "placed"), false);
  });
  assert.strictEqual(off.length, 0);
  const on = [];
  await withFakeFetch({ ...TWILIO, WHATSAPP_NOTIFY_CUSTOMER: "true" }, okFetch(on), async () => {
    assert.strictEqual(await notifyCustomerWhatsApp(order, "placed"), true);
  });
  assert.strictEqual(on.length, 1);
  assert.strictEqual(new URLSearchParams(on[0].options.body).get("To"), "whatsapp:+923285580982"); // the customer's number
});

test("owner message is skipped quietly without Twilio settings", async () => {
  let calls = 0;
  await withFakeFetch({ TWILIO_ACCOUNT_SID: undefined, TWILIO_AUTH_TOKEN: undefined, TWILIO_WHATSAPP_FROM: undefined }, async () => { calls++; }, async () => {
    assert.strictEqual(await sendOwnerWhatsApp(order), false);
  });
  assert.strictEqual(calls, 0);
});
