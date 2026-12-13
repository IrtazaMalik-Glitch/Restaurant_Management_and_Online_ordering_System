// utils/generateToken.js
// Creates a JWT and stores it in an HTTP-only cookie.
// HTTP-only means JavaScript in the browser cannot read the cookie,
// which protects the token from XSS attacks.
const jwt = require("jsonwebtoken");

const sendTokenCookie = (res, userId) => {
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // only send over HTTPS in production
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
  });
};

module.exports = sendTokenCookie;
