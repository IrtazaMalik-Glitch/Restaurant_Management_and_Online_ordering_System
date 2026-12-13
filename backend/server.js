// server.js - the starting point of the backend
require("dotenv").config(); // loads variables from the .env file
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/db");
const seedDatabase = require("./seed");
const User = require("./models/User");
const Category = require("./models/Category");
const { startOrderAutoUpdater } = require("./utils/orderAutoUpdater");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

// Stop early with a clear message if important settings are missing
if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
  console.error("Missing MONGO_URI or JWT_SECRET. Copy .env.example to .env and fill it in.");
  process.exit(1);
}

const app = express();

// ----- Middleware -----
// Allow the React app to call this API and send cookies
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json()); // read JSON request bodies
app.use(cookieParser()); // read cookies (our JWT is stored in a cookie)

// ----- Routes -----
app.get("/api", (req, res) => {
  res.json({ message: "Restaurant API is running" });
});
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/foods", require("./routes/foodRoutes"));
app.use("/api/categories", require("./routes/categoryRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/stats", require("./routes/statsRoutes"));
app.use("/api/reviews", require("./routes/reviewRoutes"));

// ----- Error handling (must be after the routes) -----
app.use(notFound);
app.use(errorHandler);

// ----- Start the server after the database connects -----
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  // First run: if the database is completely empty, add the sample data
  const userCount = await User.countDocuments();
  const categoryCount = await Category.countDocuments();
  if (userCount === 0 && categoryCount === 0) {
    console.log("Database is empty - adding sample data...");
    await seedDatabase();
  }

  // Moves confirmed orders forward automatically (Confirmed -> ... -> Delivered)
  startOrderAutoUpdater();

  const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  // Friendly message if another program is already using the port
  server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      console.error(`Port ${PORT} is already in use. Close the other program or change PORT in backend/.env`);
    } else {
      console.error("Server error:", error.message);
    }
    process.exit(1);
  });
};

startServer();
