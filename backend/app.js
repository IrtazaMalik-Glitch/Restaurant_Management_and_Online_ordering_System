// app.js - builds the Express app (separate from server.js so tests can import it)
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();
app.disable("x-powered-by");

// When the site is online, requests pass through proxies (Vercel, then Render).
// "trust proxy" makes req.ip the visitor's real address instead of the proxy's,
// so the login rate limiter counts each visitor separately.
if (process.env.NODE_ENV === "production") app.set("trust proxy", true);

// ----- Middleware -----
// Allow the React app to call this API and send cookies
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json({ limit: "100kb" })); // read JSON request bodies
app.use(cookieParser()); // read cookies (our JWT is stored in a cookie)
// Express 5 leaves req.body undefined when no body is sent; make it an empty object
app.use((req, res, next) => {
  if (!req.body || typeof req.body !== "object") req.body = {};
  next();
});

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

module.exports = app;
