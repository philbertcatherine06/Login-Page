const crypto = require("crypto");
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5001;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

const users = [
  {
    id: 1,
    name: "Philbert",
    email: "philbert@dreamboard.com",
    password: "dream12",
  },
  {
    id: 2,
    name: "Demo User",
    email: "demo@dreamboard.com",
    password: "dream12",
  },
];

const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;
const resetTokens = new Map();

function pruneExpiredResetTokens() {
  const now = Date.now();
  for (const [token, entry] of resetTokens) {
    if (entry.expiresAt <= now) {
      resetTokens.delete(token);
    }
  }
}

app.use(
  cors({
    origin: true,
  })
);
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "dreamboard-auth" });
});

app.post("/api/signup", (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email =
    typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  const confirmPassword =
    typeof req.body?.confirmPassword === "string" ? req.body.confirmPassword : "";

  if (!name) {
    return res.status(400).json({ success: false, message: "Name is required." });
  }
  if (!email) {
    return res.status(400).json({ success: false, message: "Email is required." });
  }
  if (!EMAIL_PATTERN.test(email)) {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid email address",
    });
  }
  if (!password || password.length < MIN_PASSWORD_LENGTH) {
    return res.status(400).json({
      success: false,
      message: "Password must be at least 6 characters",
    });
  }
  if (password !== confirmPassword) {
    return res.status(400).json({ success: false, message: "Passwords do not match." });
  }

  if (users.find((user) => user.email === email)) {
    return res.status(409).json({
      success: false,
      message: "This email is already registered. Please sign in.",
    });
  }

  const user = { id: Date.now(), name, email, password };
  users.push(user);

  return res.status(201).json({
    success: true,
    message: "Account created successfully!",
    user: { id: user.id, name: user.name, email: user.email },
  });
});

app.post("/api/login", (req, res) => {
  const email =
    typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required.",
    });
  }

  const user = users.find((entry) => entry.email === email);

  if (!user || user.password !== password) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password.",
    });
  }

  return res.json({
    success: true,
    message: "Login successful! Redirecting...",
    user: { id: user.id, name: user.name, email: user.email },
  });
});

app.post("/api/forgot-password", (req, res) => {
  pruneExpiredResetTokens();

  const email =
    typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";

  if (!email) {
    return res.status(400).json({ success: false, message: "Email is required." });
  }
  if (!EMAIL_PATTERN.test(email)) {
    return res.status(400).json({
      success: false,
      message: "Please enter a valid email address",
    });
  }

  const user = users.find((entry) => entry.email === email);
  if (!user) {
    return res.status(404).json({
      success: false,
      message: "No account found with this email.",
    });
  }

  const token = crypto.randomBytes(24).toString("hex");
  resetTokens.set(token, {
    email: user.email,
    expiresAt: Date.now() + RESET_TOKEN_TTL_MS,
  });

  return res.json({
    success: true,
    message: "Reset link created. Set a new password to continue.",
    token,
  });
});

app.post("/api/reset-password", (req, res) => {
  pruneExpiredResetTokens();

  const token = typeof req.body?.token === "string" ? req.body.token.trim() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  const confirmPassword =
    typeof req.body?.confirmPassword === "string" ? req.body.confirmPassword : "";

  if (!token) {
    return res.status(400).json({
      success: false,
      message: "Reset link is missing or invalid.",
    });
  }
  if (!password || password.length < MIN_PASSWORD_LENGTH) {
    return res.status(400).json({
      success: false,
      message: "Password must be at least 6 characters",
    });
  }
  if (password !== confirmPassword) {
    return res.status(400).json({ success: false, message: "Passwords do not match." });
  }

  const entry = resetTokens.get(token);
  if (!entry) {
    return res.status(400).json({
      success: false,
      message: "This reset link is invalid or has expired.",
    });
  }

  const user = users.find((item) => item.email === entry.email);
  if (!user) {
    resetTokens.delete(token);
    return res.status(404).json({
      success: false,
      message: "No account found with this email.",
    });
  }

  user.password = password;
  resetTokens.delete(token);

  return res.json({
    success: true,
    message: "Password updated. You can sign in with your new password.",
  });
});

module.exports = app;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`DreamBoard API listening on http://localhost:${PORT}`);
  });
}
