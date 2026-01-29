const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function activateUser() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
    
    const user = await User.findOne({ email: 'user@test.com' });
    if (user) {
      user.isActive = true;
      user.balance = 100;
      await user.save();
      console.log('User activated and balance added');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

activateUser();