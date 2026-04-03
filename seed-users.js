const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
require('dotenv').config();

// Import User model
const User = require('./models/User');

// MongoDB Atlas connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://denyse:<password>@cluster0-shard-00-00.xxxxx.mongodb.net:27017,cluster0-shard-00-01.xxxxx.mongodb.net:27017,cluster0-shard-00-02.xxxxx.mongodb.net:27017/EPMS?ssl=true&replicaSet=atlas-xxxxxx-shard-0&authSource=admin&retryWrites=true&w=majority';

// Demo users to create
const demoUsers = [
  {
    username: 'admin',
    password: 'password123',
    full_name: 'Administrator',
    email: 'admin@company.com',
    role: 'admin'
  },
  {
    username: 'manager',
    password: 'password123',
    full_name: 'Manager User',
    email: 'manager@company.com',
    role: 'manager'
  },
  {
    username: 'user',
    password: 'password123',
    full_name: 'Regular User',
    email: 'user@company.com',
    role: 'user'
  }
];

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log('Connected to MongoDB Atlas - emps database');

    try {
      // Clear existing users
      await User.deleteMany({});
      console.log('Cleared existing users');

      // Create demo users
      for (const userData of demoUsers) {
        const user = new User(userData);
        await user.save();
        console.log(`✓ Created user: ${user.username} (${user.role})`);
      }

      console.log('\n========================================');
      console.log('User seeding completed!');
      console.log('========================================');
      console.log('\nDemo credentials:');
      console.log('┌─────────────┬──────────────┬─────────┐');
      console.log('│ Username    │ Password     │ Role    │');
      console.log('├─────────────┼──────────────┼─────────┤');
      console.log('│ admin       │ password123  │ admin   │');
      console.log('│ manager     │ password123  │ manager │');
      console.log('│ user        │ password123  │ user    │');
      console.log('└─────────────┴──────────────┴─────────┘');
      console.log('\nYou can now login with any of these credentials.');

      process.exit(0);
    } catch (error) {
      console.error('Error during user seeding:', error);
      process.exit(1);
    }
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
