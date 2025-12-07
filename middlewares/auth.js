// exports.ensureLoggedIn = (req, res, next) => {
//   if (req.session && req.session.user) {
//     return next();
//   }

//   // redirect based on route
//   if (req.originalUrl.startsWith('/admin')) {
//     return res.redirect('/admin/login'); // admin login page
//   } else if (req.originalUrl.startsWith('/students')) {
//     return res.redirect('/students/login'); // student login page
//   }

//   res.redirect('/'); // fallback
// };

// exports.requireRole = (role) => (req, res, next) => {
//   if (req.session && req.session.user && req.session.user.role === role) {
//     return next();
//   }
//   res.status(403).send('Forbidden');
// };
// ---------------- CHECK IF LOGGED IN ----------------

//2nd updation delete if new onw works
// exports.ensureLoggedIn = (req, res, next) => {
//   if (req.session && req.session.user) {
//     return next();
//   }

//   // Auto-redirect based on requested route
//   if (req.originalUrl.startsWith("/admin")) {
//     return res.redirect("/admin/login");
//   }

//   if (req.originalUrl.startsWith("/students")) {
//     return res.redirect("/students/login");
//   }

//   if (req.originalUrl.startsWith("/staff")) {
//     return res.redirect("/staff/login");
//   }

//   return res.redirect("/");
// };


// // ---------------- REQUIRE SPECIFIC ROLE ----------------
// exports.requireRole = (role) => (req, res, next) => {
//   if (req.session && req.session.user && req.session.user.role === role) {
//     return next();
//   }

//   // Not authorized → redirect properly
//   if (role === "admin") return res.redirect("/admin/login");
//   if (role === "student") return res.redirect("/students/login");
//   if (role === "staff") return res.redirect("/staff/login");

//   res.status(403).send("Forbidden");
// };


// // ---------------- ADMIN ONLY ----------------
// exports.ensureAdmin = (req, res, next) => {
//   if (req.session.user && req.session.user.role === "admin") return next();
//   return res.redirect("/admin/login");
// };


// // ---------------- STUDENT ONLY ----------------
// exports.ensureStudent = (req, res, next) => {
//   if (req.session.user && req.session.user.role === "student") return next();
//   return res.redirect("/students/login");
// };


// // ---------------- STAFF ONLY ----------------
// exports.ensureStaff = (req, res, next) => {
//   if (req.session.user && req.session.user.role === "staff") return next();
//   return res.redirect("/staff/login");
// };
// ---------------- CHECK IF LOGGED IN ----------------
exports.ensureLoggedIn = (req, res, next) => {
  // If user is logged in → allow access
  if (req.session && req.session.user) {
    return next();
  }

  const path = req.originalUrl;

  // Auto-redirect based on route
  if (path.startsWith("/admin")) {
    return res.redirect("/admin/login");
  }

  if (path.startsWith("/students")) {
    return res.redirect("/students/login");
  }

  if (path.startsWith("/staff")) {
    return res.redirect("/staff/login");
  }

  // Default fallback
  return res.redirect("/");
};


// ---------------- REQUIRE SPECIFIC ROLE ----------------
exports.requireRole = (role) => {
  return (req, res, next) => {
    if (req.session && req.session.user && req.session.user.role === role) {
      return next();
    }

    // Unauthorized but redirect correctly
    if (role === "admin") return res.redirect("/admin/login");
    if (role === "student") return res.redirect("/students/login");
    if (role === "staff") return res.redirect("/staff/login");

    // Fallback
    return res.status(403).send("Forbidden");
  };
};


// ---------------- ADMIN ONLY ----------------
exports.ensureAdmin = (req, res, next) => {
  if (req.session.user && req.session.user.role === "admin") {
    return next();
  }
  return res.redirect("/admin/login");
};


// ---------------- STUDENT ONLY ----------------
exports.ensureStudent = (req, res, next) => {
  if (req.session.user && req.session.user.role === "student") {
    return next();
  }
  return res.redirect("/students/login");
};


// ---------------- STAFF ONLY ----------------
exports.ensureStaff = (req, res, next) => {
  if (req.session.user && req.session.user.role === "staff") {
    return next();
  }
  return res.redirect("/staff/login");
};
