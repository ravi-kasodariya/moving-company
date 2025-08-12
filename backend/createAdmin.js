require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const createAdmin = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const passwordHash = await bcrypt.hash('adminpassword', 10);

  const adminUser = new User({
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'adminpassword',  // plaintext here
    isAdmin: true,
  });
  

  await adminUser.save();
  console.log('Admin user created');
  mongoose.disconnect();
};

createAdmin();
