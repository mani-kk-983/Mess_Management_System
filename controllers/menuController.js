const Menu = require('../models/Menu');

exports.list = async (req, res) => {
  const date = req.query.date ? new Date(req.query.date) : new Date();
  const menus = await Menu.find({ date: { $gte: new Date(date.setHours(0,0,0,0)), $lte: new Date(date.setHours(23,59,59,999)) }});
  res.render('staff/menu/list', { menus, date });
};

exports.createForm = (req, res) => res.render('staff/menu/new');
exports.create = async (req, res) => {
  const { mealType, items, date } = req.body;
  const itemsArr = items.split(',').map(i=>i.trim());
  await Menu.create({ mealType, items: itemsArr, date });
  res.redirect('/staff/menu');
};
