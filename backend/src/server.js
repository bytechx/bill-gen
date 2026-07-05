const app = require('./app');
const connectDB = require('./config/db');
const User = require('./models/User');
const logger = require('./utils/logger');

// Retrieve configurations
const PORT = process.env.PORT || 5000;

// Auto-seed default admin account if database is empty
const seedAdminUser = async () => {
  try {
    const adminExists = await User.findOne({ role: 'admin' });

    if (!adminExists) {
      const email = process.env.ADMIN_EMAIL || 'admin@example.com';
      const password = process.env.ADMIN_PASSWORD;

      if (!password) {
        logger.error('ADMIN_PASSWORD is not defined in the environment variables. Admin seeding skipped!');
        return;
      }

      const adminUser = new User({
        email,
        password,
        role: 'admin'
      });

      await adminUser.save();
      logger.info(`Auto Seed: Default admin account created successfully for email ${email}`);
    } else {
      logger.info('Auto Seed: Admin account already exists. Seeding skipped.');
    }
  } catch (error) {
    logger.error('Failed to seed default admin user', error);
  }
};

// Start Server Setup
const startServer = async () => {
  try {
    // 1. Connect to Database
    await connectDB();

    // 2. Run Seeding Script
    await seedAdminUser();

    // 3. Start Listening
    app.listen(PORT, () => {
      logger.info(`Server is running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    });
  } catch (err) {
    logger.error(`Critical Server Error: ${err.message}`, err);
    process.exit(1);
  }
};

startServer();
