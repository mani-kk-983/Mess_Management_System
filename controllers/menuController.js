const Menu = require("../models/Menu");

exports.list = async (req, res, next) => {
  try {
    const date = req.query.date ? new Date(req.query.date) : new Date();
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    const menus = await Menu.find({ date: { $gte: start, $lte: end } });
    res.render("staff/menu/list", { menus, date });
  } catch (err) {
    next(err);
  }
};

exports.createForm = (req, res) => res.render("staff/menu/new");

exports.create = async (req, res, next) => {
  try {
    const { mealType, items, date } = req.body;
    const itemsArr = String(items || "")
      .split(",")
      .map((i) => i.trim())
      .filter(Boolean);
    await Menu.create({ mealType, items: itemsArr, date });
    res.redirect("/staff/menu");
  } catch (err) {
    next(err);
  }
};
