require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const connectDB = require("./config/database");
const connectRedis = require("./config/redis");
const connectElasticsearch = require("./config/elasticsearch");

const authRoutes = require("./routes/auth.routes");
const articleRoutes = require("./routes/article.routes");
const { errorHandler, notFound } = require("./middleware/error.middleware");

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Connect to Services ──────────────────────────────────────────────────────
connectDB();
connectRedis();
connectElasticsearch();

// ─── Security Middleware ──────────────────────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: (origin, cb) => {
      // If request has no Origin (same-origin / curl), allow it
      if (!origin) return cb(null, true);

      const allowed = (process.env.FRONTEND_URL || "http://localhost:3000")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      // allow if exact match
      if (allowed.includes(origin)) return cb(null, true);

      // allow localhost:3000 and localhost:* (dev) by pattern
      if (/^http:\/\/localhost:\d+$/.test(origin)) return cb(null, true);

      return cb(null, false);
    },
    credentials: true,
  }),
);

// ─── Rate Limiting ────────────────────────────────────────────────────────────
// Apply rate limit only to auth endpoints to avoid blocking unrelated API calls.
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50,
  message: { error: "Too many requests, please try again later." },
});
app.use("/api/auth/login", limiter);
app.use("/api/auth/signup", limiter);
// (Optional) protect also /me
app.use("/api/auth/me", limiter);

// ─── Request Logging & Parsing ────────────────────────────────────────────────
app.use(morgan("dev"));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/articles", articleRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ─── Error Handling ───────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📦 Environment: ${process.env.NODE_ENV}`);
});

module.exports = app;
