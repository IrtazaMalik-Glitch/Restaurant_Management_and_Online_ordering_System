// middleware/rateLimit.js
// A tiny in-memory rate limiter (no extra package needed).
// Used on login/register to slow down password guessing.
const rateLimit = ({ windowMs = 15 * 60 * 1000, max = 20 } = {}) => {
  const hits = new Map(); // ip -> { count, resetAt }

  // Forget old entries once in a while so the map doesn't grow forever
  setInterval(() => {
    const now = Date.now();
    for (const [ip, entry] of hits) if (entry.resetAt <= now) hits.delete(ip);
  }, windowMs).unref();

  return (req, res, next) => {
    if (process.env.NODE_ENV === "test") return next();
    const now = Date.now();
    let entry = hits.get(req.ip);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(req.ip, entry);
    }
    entry.count += 1;
    if (entry.count > max) {
      return res.status(429).json({ message: "Too many attempts. Please try again in a few minutes." });
    }
    next();
  };
};

module.exports = rateLimit;
