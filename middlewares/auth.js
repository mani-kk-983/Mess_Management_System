exports.ensureLoggedIn = (req, res, next) => {
  if (req.session && req.session.user) {
    return next();
  }

  const reqPath = req.originalUrl || "";
  if (reqPath.startsWith("/admin")) {
    return res.redirect("/admin/login");
  }
  if (reqPath.startsWith("/students")) {
    return res.redirect("/students/login");
  }
  if (reqPath.startsWith("/staff")) {
    return res.redirect("/staff/login");
  }
  return res.redirect("/");
};

exports.requireRole = (role) => {
  return (req, res, next) => {
    if (req.session && req.session.user && req.session.user.role === role) {
      return next();
    }

    if (role === "admin") return res.redirect("/admin/login");
    if (role === "student") return res.redirect("/students/login");
    if (role === "staff") return res.redirect("/staff/login");

    return res.status(403).send("Forbidden");
  };
};

exports.ensureAdmin = (req, res, next) => {
  if (req.session && req.session.user && req.session.user.role === "admin") {
    return next();
  }
  return res.redirect("/admin/login");
};

exports.ensureStudent = (req, res, next) => {
  if (req.session && req.session.user && req.session.user.role === "student") {
    return next();
  }
  return res.redirect("/students/login");
};

exports.ensureStaff = (req, res, next) => {
  if (req.session && req.session.user && req.session.user.role === "staff") {
    return next();
  }
  return res.redirect("/staff/login");
};
