const createError = require("http-errors");
const crypto = require("crypto");
const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const logger = require("morgan");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const mongoose = require("mongoose");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
require("dotenv").config();

const indexRouter = require("./routes/index");
const usersRouter = require("./routes/users");
const adminRouter = require("./routes/admin");
const studentRouter = require("./routes/students");
const staffRouter = require("./routes/staff");

const app = express();

// Trust first reverse proxy (Render, Railway, Fly.io, Nginx, etc.)
app.set("trust proxy", 1);

// ------------------------------
// Environment Validation
// ------------------------------
const mongoUri = process.env.MONGO_URI;
if (!mongoUri) {
  throw new Error(
    "Missing required environment variable: MONGO_URI. Copy .env.example to .env and configure your MongoDB connection string."
  );
}

let sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret) {
  console.warn(
    "⚠️ SESSION_SECRET is not set. Using a temporary random secret; sessions will reset on restart. Set SESSION_SECRET in production."
  );
  sessionSecret = crypto.randomBytes(32).toString("hex");
}

// ------------------------------
// MongoDB Connection
// ------------------------------
mongoose
  .connect(mongoUri)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// Cron jobs
if (process.env.DISABLE_CRON !== "true") {
  require("./jobs/cronJobs");
}

// ------------------------------
// Health Check (before rate limit & sessions)
// ------------------------------
app.get("/health", (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    status: dbReady ? "ok" : "degraded",
    db: dbReady ? "connected" : "disconnected"
  });
});

// ------------------------------
// Sessions (Mongo Store)
// ------------------------------
const cookieSecureSetting =
  process.env.COOKIE_SECURE === "true"
    ? true
    : process.env.COOKIE_SECURE === "false"
      ? false
      : "auto";

app.use(
  session({
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: mongoUri }),
    cookie: {
      maxAge: 1000 * 60 * 60 * 24, // 1 day
      httpOnly: true,
      sameSite: "lax",
      secure: cookieSecureSetting
    }
  })
);

// ------------------------------
// View Engine
// ------------------------------
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

// ------------------------------
// Helmet with CSP Fix (QR Scanner Works)
// ------------------------------
app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        "default-src": ["'self'"],
        "script-src": ["'self'", "https://unpkg.com", "'unsafe-inline'"],
        "style-src": ["'self'", "'unsafe-inline'"],
        "img-src": ["'self'", "data:", "blob:", "https:"],
        "media-src": ["'self'", "blob:"],
        "connect-src": ["'self'", "https://unpkg.com"]
      }
    },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: false
  })
);

// ------------------------------
// Rate Limiters
// ------------------------------
app.use(
  rateLimit({
    windowMs: 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: "Too many requests. Try again later."
  })
);

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.method !== "POST",
  message: "Too many login attempts. Please try again in 15 minutes."
});
app.use(["/admin/login", "/students/login", "/staff/login"], loginLimiter);

// ------------------------------
// Core Middleware
// ------------------------------
app.use(logger(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// ------------------------------
// Static Files
// ------------------------------
app.use(express.static(path.join(__dirname, "public")));

// ------------------------------
// Routes
// ------------------------------
app.use("/", indexRouter);
app.use("/users", usersRouter);
app.use("/admin", adminRouter);
app.use("/students", studentRouter);
app.use("/staff", staffRouter);

// ------------------------------
// 404 Handler
// ------------------------------
app.use((req, res, next) => {
  next(createError(404));
});

// ------------------------------
// Error Handler
// ------------------------------
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) {
    console.error("Unhandled error:", err);
  }

  const wantsJson =
    req.xhr ||
    (req.headers.accept && req.headers.accept.includes("application/json"));

  if (wantsJson) {
    return res.status(status).json({
      error: status >= 500 && process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message
    });
  }

  res.locals.message =
    status >= 500 && process.env.NODE_ENV === "production"
      ? "Something went wrong. Please try again later."
      : err.message;
  res.locals.error = req.app.get("env") === "development" ? err : { status };

  res.status(status);
  res.render("error");
});

module.exports = app;
