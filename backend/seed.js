// seed.js - fills the database with sample categories, foods and users.
//
// Two ways it is used:
// 1. "npm run seed"  -> RESETS the database (deletes everything) and adds the sample data.
// 2. server.js calls seedDatabase() automatically when the database is empty
//    (for example the very first time you start the project).
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Category = require("./models/Category");
const Food = require("./models/Food");
const User = require("./models/User");
const Order = require("./models/Order");
const Review = require("./models/Review");
const updateFoodRatings = require("./utils/updateFoodRatings");

const img = (id) => `https://images.unsplash.com/photo-${id}?w=600&q=80&auto=format&fit=crop`;

const categories = [
  { name: "Burgers", description: "Juicy grilled burgers made with fresh buns" },
  { name: "Pizza", description: "Stone-baked pizzas with fresh toppings" },
  { name: "Fast Food", description: "Quick bites, fries and fried chicken" },
  { name: "BBQ", description: "Charcoal grilled tikkas, kebabs and steaks" },
  { name: "Rice", description: "Biryani and fried rice dishes" },
  { name: "Drinks", description: "Cold drinks, shakes and juices" },
  { name: "Desserts", description: "Sweet treats to finish your meal" },
];

// category is the category NAME here; it is replaced with the real ObjectId below
const foods = [
  { name: "Classic Beef Burger", category: "Burgers", price: 650, popular: true, image: img("1568901346375-23c9450c58cd"), description: "Grilled beef patty with cheddar cheese, lettuce, tomato and our special sauce." },
  { name: "Double Smash Burger", category: "Burgers", price: 950, image: img("1553979459-d2229ba7433b"), description: "Two smashed beef patties, double cheese, caramelised onions and pickles." },
  { name: "Crispy Chicken Burger", category: "Burgers", price: 700, image: img("1606755962773-d324e0a13086"), description: "Crispy fried chicken fillet with coleslaw and spicy mayo in a soft brioche bun." },
  { name: "Cheese Lover Burger", category: "Burgers", price: 800, image: img("1571091718767-18b5b1457add"), description: "Beef patty loaded with melted cheese, fresh veggies and garlic mayo." },
  { name: "Margherita Pizza", category: "Pizza", price: 1200, image: img("1574071318508-1cdbab80d002"), description: "Classic pizza with tomato sauce, mozzarella cheese and fresh basil." },
  { name: "Pepperoni Pizza", category: "Pizza", price: 1500, popular: true, image: img("1513104890138-7c749659a591"), description: "Loaded with beef pepperoni slices and extra mozzarella cheese." },
  { name: "Chicken Fajita Pizza", category: "Pizza", price: 1600, image: img("1565299624946-b28f40a0ae38"), description: "Spicy fajita chicken, onions, capsicum and olives on a cheesy base." },
  { name: "Loaded Fries", category: "Fast Food", price: 450, image: img("1573080496219-bb080dd4f877"), description: "Crispy fries topped with cheese sauce, jalapenos and chicken chunks." },
  { name: "Fried Chicken (4 pcs)", category: "Fast Food", price: 900, popular: true, image: img("1626082927389-6cd097cdc6ec"), description: "Four pieces of golden, crispy, spicy fried chicken." },
  { name: "Chicken Strips", category: "Fast Food", price: 650, image: img("1562967914-608f82629710"), description: "Tender chicken strips served with garlic dip." },
  { name: "Burger Meal Deal", category: "Fast Food", price: 990, image: img("1561758033-d89a9ad46330"), description: "Beef burger with a large serving of fries and a drink." },
  { name: "Chicken Tikka Skewers", category: "BBQ", price: 850, popular: true, image: img("1599487488170-d11ec9c172f0"), description: "Charcoal grilled chicken tikka marinated in traditional spices." },
  { name: "Seekh Kebab Platter", category: "BBQ", price: 950, image: img("1555939594-58d7cb561ad1"), description: "Juicy beef seekh kebabs served with mint chutney and naan." },
  { name: "BBQ Beef Ribs", category: "BBQ", price: 1800, image: img("1529193591184-b1d58069ecdd"), description: "Slow cooked beef ribs glazed with smoky BBQ sauce." },
  { name: "Grilled Steak & Fries", category: "BBQ", price: 2200, image: img("1600891964092-4316c288032e"), description: "Tender grilled beef steak served with fries and pepper sauce." },
  { name: "Chicken Biryani", category: "Rice", price: 550, popular: true, image: img("1563379091339-03b21ab4a4f8"), description: "Aromatic basmati rice cooked with spicy chicken and fried onions." },
  { name: "Egg Fried Rice", category: "Rice", price: 600, image: img("1603133872878-684f208fb84b"), description: "Wok-fried rice with egg, vegetables and soy sauce." },
  { name: "Fresh Lemonade", category: "Drinks", price: 250, image: img("1437418747212-8d9709afab22"), description: "Chilled lemonade made with fresh lemons and mint." },
  { name: "Oreo Milkshake", category: "Drinks", price: 450, image: img("1572490122747-3968b75cc699"), description: "Thick creamy milkshake blended with Oreo cookies." },
  { name: "Mocktail Special", category: "Drinks", price: 350, available: false, image: img("1544145945-f90425340c7e"), description: "Our chef's special fruity mocktail of the day." },
  { name: "Chocolate Fudge Cake", category: "Desserts", price: 500, popular: true, image: img("1578985545062-69928b1d9587"), description: "Rich chocolate cake with layers of fudge frosting." },
  { name: "Ice Cream Scoops", category: "Desserts", price: 350, image: img("1563805042-7684c019e1cb"), description: "Three scoops of ice cream: vanilla, chocolate and strawberry." },
  { name: "Caramel Sundae", category: "Desserts", price: 450, image: img("1551024506-0bccd828d307"), description: "Vanilla ice cream topped with warm caramel sauce and wafers." },
];

// Deletes old data and inserts the sample data.
// Expects that mongoose is already connected.
const seedDatabase = async () => {
  await Promise.all([
    Category.deleteMany(),
    Food.deleteMany(),
    User.deleteMany(),
    Order.deleteMany(),
    Review.deleteMany(),
  ]);

  // Insert categories, then link each food to its category's ObjectId
  const createdCategories = await Category.insertMany(categories);
  const foodsWithIds = foods.map((food) => {
    const category = createdCategories.find((c) => c.name === food.category);
    return { ...food, category: category._id };
  });
  await Food.insertMany(foodsWithIds);

  const customerPassword = await bcrypt.hash("customer123", 10);

  // Create one admin and one demo customer
  const [, demoCustomer] = await User.create([
    {
      name: "Restaurant Admin",
      email: "admin@restaurant.com",
      password: await bcrypt.hash("admin123", 10),
      role: "admin",
    },
    {
      name: "Demo Customer",
      email: "customer@test.com",
      password: customerPassword,
      role: "customer",
      phone: "0300-1234567",
      address: "House 12, Street 5, Gulberg, Lahore",
    },
  ]);

  // ----- Sample delivered orders and reviews, so ratings show on the website -----
  const allFoods = await Food.find();
  const findFood = (name) => allFoods.find((f) => f.name === name);

  // Creates a delivered order for a customer. items = [["Food name", quantity], ...]
  const createDeliveredOrder = async (customer, items, daysAgo) => {
    const date = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
    const orderItems = items.map(([name, quantity]) => {
      const food = findFood(name);
      return { food: food._id, name: food.name, image: food.image, price: food.price, quantity };
    });
    const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const deliveryFee = subtotal >= 2000 ? 0 : 150;
    return Order.create({
      orderId: `ORD-SAMPLE-${Math.floor(100000 + Math.random() * 900000)}`,
      userId: customer._id,
      customerName: customer.name,
      phone: "0300-0000000",
      address: "Kotla Arab Ali Khan, Bhimber Road",
      items: orderItems,
      subtotal,
      deliveryFee,
      totalAmount: subtotal + deliveryFee,
      orderStatus: "Delivered",
      confirmedAt: date,
      deliveredAt: date,
      createdAt: date,
    });
  };

  const sampleReviews = [
    { name: "Ayesha Khan", email: "ayesha@test.com", items: [["Chicken Biryani", 2], ["Fresh Lemonade", 2]], rating: 5, days: 2,
      comment: "The biryani tastes just like home. Delivery was quick and the food was still hot!" },
    { name: "Hamza Raza", email: "hamza@test.com", items: [["Double Smash Burger", 1], ["Loaded Fries", 1]], rating: 5, days: 4,
      comment: "Best smash burger in town. Ordering online was super easy." },
    { name: "Sara Malik", email: "sara@test.com", items: [["Chicken Tikka Skewers", 2], ["Pepperoni Pizza", 1]], rating: 4, days: 6,
      comment: "Loved the tikka and the pizza. Great portions and a friendly rider." },
  ];

  for (const sample of sampleReviews) {
    const customer = await User.create({
      name: sample.name,
      email: sample.email,
      password: customerPassword,
      role: "customer",
    });
    const order = await createDeliveredOrder(customer, sample.items, sample.days);
    await Review.create({
      order: order._id,
      user: customer._id,
      userName: customer.name,
      foods: order.items.map((i) => i.food),
      rating: sample.rating,
      comment: sample.comment,
      createdAt: order.createdAt,
    });
    order.reviewed = true;
    await order.save();
  }

  // The demo customer gets one delivered order that is NOT rated yet,
  // so you can try the "Rate your order" feature straight away.
  await createDeliveredOrder(demoCustomer, [["Classic Beef Burger", 1], ["Chocolate Fudge Cake", 1]], 1);

  // Calculate the average rating of every food
  await updateFoodRatings(allFoods.map((f) => f._id));

  console.log(`Sample data added: ${createdCategories.length} categories and ${foods.length} foods.`);
  console.log("Admin login:    admin@restaurant.com / admin123");
  console.log("Customer login: customer@test.com / customer123");
  console.log(`Sample reviews added: ${sampleReviews.length}`);
};

// This part only runs when you type "npm run seed" (node seed.js),
// not when server.js imports this file.
if (require.main === module) {
  mongoose
    .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 })
    .then(async () => {
      console.log("Connected to MongoDB. Resetting and seeding...");
      await seedDatabase();
      await mongoose.disconnect();
    })
    .catch((error) => {
      console.error("Seeding failed:", error.message);
      console.error("Is MongoDB running? Start everything with \"npm run dev\" in the main folder.");
      process.exit(1);
    });
}

module.exports = seedDatabase;
