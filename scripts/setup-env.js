// scripts/setup-env.js
// Runs automatically after "npm install".
// If backend/.env does not exist yet, it creates it from .env.example
// and fills in a random JWT secret, so the project works straight away.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const envPath = path.join(__dirname, "..", "backend", ".env");
const examplePath = path.join(__dirname, "..", "backend", ".env.example");

if (fs.existsSync(envPath)) {
  console.log("backend/.env already exists - keeping it.");
} else {
  const secret = crypto.randomBytes(32).toString("hex");
  const content = fs
    .readFileSync(examplePath, "utf8")
    .replace("replace_with_a_long_random_secret", secret);
  fs.writeFileSync(envPath, content);
  console.log("Created backend/.env with a random JWT secret.");
}
