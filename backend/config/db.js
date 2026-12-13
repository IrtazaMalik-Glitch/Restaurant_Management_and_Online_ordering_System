// config/db.js
// Connects our app to MongoDB using Mongoose.
// If the database is not ready yet, it tries again a few times before giving up.
const mongoose = require("mongoose");

const MAX_ATTEMPTS = 10;
const WAIT_SECONDS = 3;

const wait = (seconds) => new Promise((resolve) => setTimeout(resolve, seconds * 1000));

const connectDB = async () => {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const conn = await mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 5000,
      });
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return;
    } catch (error) {
      console.error(`MongoDB connection failed (attempt ${attempt}/${MAX_ATTEMPTS}): ${error.message}`);
      if (attempt < MAX_ATTEMPTS) {
        await wait(WAIT_SECONDS);
      }
    }
  }

  console.error("Could not connect to MongoDB. Is MongoDB running? Check MONGO_URI in backend/.env");
  process.exit(1); // Stop the server if the database is not available
};

module.exports = connectDB;
