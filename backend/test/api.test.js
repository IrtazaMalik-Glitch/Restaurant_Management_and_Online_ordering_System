// test/api.test.js - end-to-end API tests. Run with: npm test (in backend/)
// Uses a throw-away in-memory MongoDB, so your real data is never touched.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret";
process.env.CLIENT_URL = "http://localhost:5173";
process.env.DELIVERY_TIME_MINUTES = "1";

const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongod, server, base;
const jar = {}; // cookies per user

const call = async (who, method, path, body) => {
  const res = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", ...(jar[who] ? { Cookie: jar[who] } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const set = res.headers.get("set-cookie");
  if (set && set.startsWith("token=") && !set.startsWith("token=;")) jar[who] = set.split(";")[0];
  let data = null;
  try { data = await res.json(); } catch {}
  return { status: res.status, data };
};

before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri("restaurant_test"));
  await require("../seed")();
  server = require("../app").listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server.close();
  await mongoose.disconnect();
  await mongod.stop();
});

test("api root + 404", async () => {
  assert.equal((await call("g", "GET", "/api")).status, 200);
  assert.equal((await call("g", "GET", "/api/nope")).status, 404);
});

test("auth: validation, register, login, me, logout", async () => {
  assert.equal((await call("g", "POST", "/api/auth/register", {})).status, 400);
  assert.equal((await call("g", "POST", "/api/auth/register", { name: {}, email: "a@b.co", password: "123456" })).status, 400);
  assert.equal((await call("g", "POST", "/api/auth/login", { email: { $ne: "" }, password: "x" })).status, 400);
  const r = await call("u", "POST", "/api/auth/register", { name: "Test User", email: " New@Test.com ", password: "secret1" });
  assert.equal(r.status, 201);
  assert.equal(r.data.user.email, "new@test.com");
  assert.equal(r.data.user.password, undefined);
  assert.equal((await call("g", "POST", "/api/auth/register", { name: "Dup", email: "new@test.com", password: "secret1" })).status, 400);
  assert.equal((await call("u", "GET", "/api/auth/me")).data.user.email, "new@test.com");
  assert.equal((await call("g", "GET", "/api/auth/me")).data.user, null);
  assert.equal((await call("x", "POST", "/api/auth/login", { email: "new@test.com", password: "wrong" })).status, 401);
  assert.equal((await call("x", "POST", "/api/auth/login", { email: "NEW@test.com", password: "secret1" })).status, 200);
});

test("authorization: admin routes blocked for guests and customers", async () => {
  await call("c", "POST", "/api/auth/login", { email: "customer@test.com", password: "customer123" });
  await call("a", "POST", "/api/auth/login", { email: "admin@restaurant.com", password: "admin123" });
  for (const who of ["g", "c"]) {
    const expected = who === "g" ? 401 : 403;
    assert.equal((await call(who, "GET", "/api/stats")).status, expected);
    assert.equal((await call(who, "GET", "/api/users")).status, expected);
    assert.equal((await call(who, "POST", "/api/categories", { name: "X" })).status, expected);
  }
  assert.equal((await call("a", "GET", "/api/stats")).status, 200);
});

test("foods + categories CRUD and validation", async () => {
  const foods = (await call("g", "GET", "/api/foods")).data;
  assert.ok(foods.length > 10);
  assert.ok((await call("g", "GET", "/api/foods?search=burger")).data.length >= 4);
  assert.equal((await call("g", "GET", "/api/foods?search=(((")).status, 200); // regex-safe
  assert.equal((await call("g", "GET", "/api/foods?category=bad")).status, 200);
  assert.equal((await call("g", "GET", "/api/foods/bad")).status, 400);
  const cat = (await call("a", "POST", "/api/categories", { name: "Test Cat" })).data;
  assert.equal((await call("a", "POST", "/api/categories", { name: "Test Cat" })).status, 400);
  const bad = { name: "T", description: "d", price: -1, image: "i", category: cat._id };
  assert.equal((await call("a", "POST", "/api/foods", bad)).status, 400);
  assert.equal((await call("a", "POST", "/api/foods", { ...bad, price: 100, category: "nope" })).status, 400);
  const f = await call("a", "POST", "/api/foods", { ...bad, price: 100 });
  assert.equal(f.status, 201);
  assert.equal((await call("a", "DELETE", `/api/categories/${cat._id}`)).status, 400); // in use
  assert.equal((await call("a", "PUT", `/api/foods/${f.data._id}`, { ...bad, price: 120 })).data.price, 120);
  assert.equal((await call("a", "DELETE", `/api/foods/${f.data._id}`)).status, 200);
  assert.equal((await call("a", "DELETE", `/api/categories/${cat._id}`)).status, 200);
});

test("orders: price from DB, validation, lifecycle, review", async () => {
  const foods = (await call("g", "GET", "/api/foods")).data;
  const burger = foods.find((f) => f.name === "Classic Beef Burger");
  const unavailable = foods.find((f) => !f.available);
  const info = { customerName: "Cust", phone: "0300-1234567", address: "House 12, Street 5, Lahore", paymentMethod: "Cash on Delivery" };

  assert.equal((await call("g", "POST", "/api/orders", {})).status, 401);
  assert.equal((await call("c", "POST", "/api/orders", { ...info, items: [] })).status, 400);
  assert.equal((await call("c", "POST", "/api/orders", { ...info, items: [null] })).status, 400);
  assert.equal((await call("c", "POST", "/api/orders", { ...info, items: [{ food: burger._id, quantity: 99 }] })).status, 400);
  assert.equal((await call("c", "POST", "/api/orders", { ...info, items: [{ food: unavailable._id, quantity: 1 }] })).status, 400);
  assert.equal((await call("c", "POST", "/api/orders", { ...info, phone: "abc", items: [{ food: burger._id, quantity: 1 }] })).status, 400);

  const o = await call("c", "POST", "/api/orders", { ...info, items: [{ food: burger._id, quantity: 2, price: 1 }] });
  assert.equal(o.status, 201);
  assert.equal(o.data.order.subtotal, burger.price * 2);
  assert.equal(o.data.order.deliveryFee, 150);
  const id = o.data.order._id;

  // other customer can't see it
  assert.equal((await call("u", "GET", `/api/orders/${id}`)).status, 403);
  assert.equal((await call("c", "GET", `/api/orders/${id}`)).status, 200);
  // customer can't confirm; can't review before delivery
  assert.equal((await call("c", "PUT", `/api/orders/${id}`, { orderStatus: "Confirmed" })).status, 400);
  assert.equal((await call("c", "POST", "/api/reviews", { orderId: id, rating: 5 })).status, 400);

  // admin confirms; re-confirming must not restart the timer
  const c1 = (await call("a", "PUT", `/api/orders/${id}`, { orderStatus: "Confirmed" })).data.order;
  assert.equal(c1.autoProgress, true);
  const c2 = (await call("a", "PUT", `/api/orders/${id}`, { orderStatus: "Confirmed" })).data.order;
  assert.equal(c2.confirmedAt, c1.confirmedAt);
  assert.equal((await call("a", "PUT", `/api/orders/${id}`, { orderStatus: "Bogus" })).status, 400);

  assert.equal((await call("a", "PUT", `/api/orders/${id}`, { orderStatus: "Delivered" })).status, 200);

  // review flow
  assert.equal((await call("c", "POST", "/api/reviews", { orderId: id, rating: 9 })).status, 400);
  assert.equal((await call("u", "POST", "/api/reviews", { orderId: id, rating: 5 })).status, 403);
  assert.equal((await call("c", "POST", "/api/reviews", { orderId: id, rating: 4, comment: "Good" })).status, 201);
  assert.equal((await call("c", "POST", "/api/reviews", { orderId: id, rating: 4 })).status, 400);
  const food = (await call("g", "GET", `/api/foods/${burger._id}`)).data;
  assert.ok(food.reviewCount >= 1);
  const all = (await call("a", "GET", "/api/reviews/all")).data;
  const mine = all.find((r) => r.order._id === id);
  assert.equal((await call("a", "DELETE", `/api/reviews/${mine._id}`)).status, 200);

  // customer cancel own pending order
  const o2 = (await call("c", "POST", "/api/orders", { ...info, items: [{ food: burger._id, quantity: 1 }] })).data.order;
  assert.equal((await call("c", "PUT", `/api/orders/${o2._id}`, { orderStatus: "Cancelled" })).status, 200);
});

test("profile update + password change; customer delete", async () => {
  assert.equal((await call("u", "PUT", "/api/users/profile", { name: "N" })).status, 400);
  assert.equal((await call("u", "PUT", "/api/users/profile", { name: "Test User", newPassword: "abcdef", currentPassword: "bad" })).status, 400);
  assert.equal((await call("u", "PUT", "/api/users/profile", { name: "Test User", phone: "0300 1234567", newPassword: "abcdef", currentPassword: "secret1" })).status, 200);
  assert.equal((await call("z", "POST", "/api/auth/login", { email: "new@test.com", password: "abcdef" })).status, 200);
  const users = (await call("a", "GET", "/api/users")).data;
  const u = users.find((x) => x.email === "new@test.com");
  assert.equal((await call("a", "DELETE", `/api/users/${u._id}`)).status, 200);
});

test("malformed JSON gives 400, not 500", async () => {
  const res = await fetch(base + "/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{bad" });
  assert.equal(res.status, 400);
});
