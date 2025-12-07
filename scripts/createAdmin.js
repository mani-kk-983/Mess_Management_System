const mongoose = require('mongoose');
require('dotenv').config();
const Admin = require('../models/Admin');

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    //now there are two admins in DB admin and prajwal you can create another by addmin new name and password and by running node scripts/Admin/js in terminal
    // const admin = new Admin({ username: 'admin', password: 'admin@123' });
     const admin = new Admin({ username: 'Prajwal', password: 'prajwal@123' });

    await admin.save();
    console.log('✅ Admin created');
    mongoose.disconnect();
  })
  .catch(console.error);
