const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

    // Create default admin if doesn't exist
    await createDefaultAdmin();
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
};

const createDefaultAdmin = async () => {
  try {
    const Librarian = require('../models/Librarian');
    const adminExists = await Librarian.findOne({ email: process.env.ADMIN_EMAIL });
    
    if (!adminExists) {
      const admin = await Librarian.create({
        name: 'Admin',
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
        role: 'admin'
      });
      console.log('✅ Default admin created');
    }
  } catch (error) {
    console.error('Error creating default admin:', error.message);
  }
};

module.exports = connectDB;
