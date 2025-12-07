
// const createError = require('http-errors');
// const express = require('express');
// const path = require('path');
// const cookieParser = require('cookie-parser');
// const logger = require('morgan');
// const session = require('express-session');
// const MongoStore = require('connect-mongo');
// const mongoose = require('mongoose');
// const helmet = require('helmet');
// const rateLimit = require('express-rate-limit');
// require('dotenv').config();

// const indexRouter = require('./routes/index');
// const usersRouter = require('./routes/users');
// const adminRouter = require('./routes/admin');
// const studentRouter = require('./routes/students');
// const staffRouter = require('./routes/staff');


// const app = express();

// // ------------------------------
// // MongoDB Connection
// // ------------------------------
// mongoose.connect(process.env.MONGO_URI)
//   .then(() => console.log("✅ MongoDB connected"))
//   .catch(err => console.error("MongoDB error:", err));

// // Cron jobs
// require('./jobs/cronJobs');

// // ------------------------------
// // Sessions (stored in MongoDB)
// // ------------------------------
// app.use(session({
//   secret: process.env.SESSION_SECRET || "fallbacksecret",
//   resave: false,
//   saveUninitialized: false,
//   store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
//   cookie: { 
//     maxAge: 1000 * 60 * 60 * 24,  // 1 day
//     httpOnly: true,
//     sameSite: 'lax'
//   }
// }));

// // ------------------------------
// // View Engine
// // ------------------------------
// app.set('views', path.join(__dirname, 'views'));
// app.set('view engine', 'ejs');

// // ------------------------------
// // Security Layer (Must come early)
// // ------------------------------
// app.use(helmet());
// app.use(rateLimit({
//   windowMs: 60 * 1000,
//   max: 200,
//   message: "Too many requests. Please slow down."
// }));

// // ------------------------------
// // Core Middleware
// // ------------------------------
// app.use(logger('dev'));
// app.use(express.json());
// app.use(express.urlencoded({ extended: false }));
// app.use(cookieParser());

// // ------------------------------
// // Static Files
// // ------------------------------
// app.use(express.static(path.join(__dirname, 'public')));

// // ------------------------------
// // Routes
// // ------------------------------
// app.use('/', indexRouter);
// app.use('/users', usersRouter);
// app.use('/admin', adminRouter);
// app.use('/students', studentRouter);
// app.use('/staff', staffRouter);

// // ------------------------------
// // 404 - Page Not Found
// // ------------------------------
// app.use((req, res, next) => {
//   next(createError(404));
// });

// // ------------------------------
// // Error Handler (Safe Output)
// // ------------------------------
// app.use((err, req, res, next) => {
//   res.locals.message = err.message;
//   res.locals.error = req.app.get('env') === 'development' ? err : {};

//   res.status(err.status || 500);
//   res.render('error');   // Ensure error.ejs exists
// });

// module.exports = app;
// const createError = require('http-errors');
// const express = require('express');
// const path = require('path');
// const cookieParser = require('cookie-parser');
// const logger = require('morgan');
// const session = require('express-session');
// const MongoStore = require('connect-mongo');
// const mongoose = require('mongoose');
// const rateLimit = require('express-rate-limit');
// require('dotenv').config();

// const indexRouter = require('./routes/index');
// const usersRouter = require('./routes/users');
// const adminRouter = require('./routes/admin');
// const studentRouter = require('./routes/students');
// const staffRouter = require('./routes/staff');

// const app = express();

// // ------------------------------
// // MongoDB Connection
// // ------------------------------
// mongoose.connect(process.env.MONGO_URI)
//   .then(() => console.log("✅ MongoDB connected"))
//   .catch(err => console.error("MongoDB error:", err));

// require('./jobs/cronJobs');

// // ------------------------------
// // Sessions (Mongo Store)
// // ------------------------------
// app.use(
//   session({
//     secret: process.env.SESSION_SECRET || "fallbacksecret",
//     resave: false,
//     saveUninitialized: false,
//     store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
//     cookie: {
//       maxAge: 1000 * 60 * 60 * 24,
//       httpOnly: true,
//       sameSite: "lax",
//     },
//   })
// );

// // ------------------------------
// // View Engine
// // ------------------------------
// app.set("views", path.join(__dirname, "views"));
// app.set("view engine", "ejs");

// // ------------------------------
// // Security: Helmet (with CSP FIXED for QR scanning)
// // ------------------------------
// const helmet = require("helmet");

// app.use(
//   helmet({
//     contentSecurityPolicy: {
//       useDefaults: true,
//       directives: {
//         "script-src": [
//           "'self'",
//           "https://unpkg.com",
//           "'unsafe-inline'"   // Required for QR scanner inline scripts
//         ],
//         "img-src": ["'self'", "data:", "blob:", "https://unpkg.com"],
//         "connect-src": ["'self'", "https://unpkg.com"],
//         "media-src": ["'self'", "blob:"],
//         "frame-src": ["'self'"],
//       },
//     },
//     crossOriginEmbedderPolicy: false,
//     crossOriginResourcePolicy: false,
//   })
// );

// // ------------------------------
// // Rate Limiter
// // ------------------------------
// app.use(
//   rateLimit({
//     windowMs: 60 * 1000,
//     max: 200,
//     message: "Too many requests. Try again later.",
//   })
// );

// // ------------------------------
// // Core Middleware
// // ------------------------------
// app.use(logger("dev"));
// app.use(express.json());
// app.use(express.urlencoded({ extended: false }));
// app.use(cookieParser());

// // ------------------------------
// // Static Files
// // ------------------------------
// app.use(express.static(path.join(__dirname, "public")));

// // ------------------------------
// // Routing
// // ------------------------------
// app.use("/", indexRouter);
// app.use("/users", usersRouter);
// app.use("/admin", adminRouter);
// app.use("/students", studentRouter);
// app.use("/staff", staffRouter);

// // ------------------------------
// // 404 Handler
// // ------------------------------
// app.use((req, res, next) => {
//   next(createError(404));
// });

// // ------------------------------
// // Error Handler
// // ------------------------------
// app.use((err, req, res, next) => {
//   res.locals.message = err.message;
//   res.locals.error = req.app.get("env") === "development" ? err : {};

//   res.status(err.status || 500);
//   res.render("error");
// });

// module.exports = app;

//final one
const createError = require("http-errors");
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

// ------------------------------
// MongoDB Connection
// ------------------------------
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("MongoDB error:", err));

// cron jobs
require("./jobs/cronJobs");

// ------------------------------
// Sessions (Mongo Store)
// ------------------------------
app.use(
  session({
    secret: process.env.SESSION_SECRET || "fallbacksecret",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
    cookie: {
      maxAge: 1000 * 60 * 60 * 24, // 1 day
      httpOnly: true,
      sameSite: "lax",
    },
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
        "script-src": [
          "'self'",
          "https://unpkg.com",
          "'unsafe-inline'"
        ],
        "style-src": [
          "'self'",
          "'unsafe-inline'"
        ],
        "img-src": ["'self'", "data:", "blob:", "https://*"],
        "media-src": ["'self'", "blob:"],
        "connect-src": ["'self'", "https://unpkg.com"],
      },
    },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: false,
  })
);


// ------------------------------
// Rate Limiter
// ------------------------------
app.use(
  rateLimit({
    windowMs: 60 * 1000,
    max: 200,
    message: "Too many requests. Try again later.",
  })
);

// ------------------------------
// Core Middleware
// ------------------------------
app.use(logger("dev"));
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
  res.locals.message = err.message;
  res.locals.error = req.app.get("env") === "development" ? err : {};

  res.status(err.status || 500);
  res.render("error");
});

module.exports = app;
