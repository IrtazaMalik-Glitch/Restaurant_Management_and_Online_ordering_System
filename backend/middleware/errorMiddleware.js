// middleware/errorMiddleware.js
// Express 5 automatically sends errors thrown in async controllers here,
// so we don't need try/catch in every controller.

// Runs when no route matched the request
const notFound = (req, res, next) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

// Central error handler: turns errors into friendly JSON messages
const errorHandler = (err, req, res, next) => {
  console.error(err.message);

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Server error";

  // Never leak internal error details to visitors in production
  if (statusCode >= 500 && process.env.NODE_ENV === "production") {
    message = "Server error";
  }

  // Invalid MongoDB ObjectId, e.g. /api/foods/abc
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid ID";
  }

  // Mongoose validation failed (missing required field, etc.)
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }

  // Duplicate unique value (e.g. same email registered twice)
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `This ${field} already exists`;
  }

  res.status(statusCode).json({ message });
};

module.exports = { notFound, errorHandler };
