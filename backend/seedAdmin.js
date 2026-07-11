
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('Connected to MongoDB for seeding');
    
    const adminExists = await User.findOne({ role: 'admin' });
    if (adminExists) {
      console.log('Admin already exists');
      process.exit(0);
    }

    const admin = await User.create({
      name: 'Abdul Ajij Sarkar',
      email: 'admin@tamannainfoedge.com',
      password: 'admin123',
      role: 'admin'
    });

    console.log('Admin created successfully');
    console.log('Email: admin@tamannainfoedge.com');
    console.log('Password: admin123');
    process.exit(0);
  })
  .catch(err => {
    console.error('Error seeding admin:', err);
    process.exit(1);
  });
