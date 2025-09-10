const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/50rsgame', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
        
        // Initialize default settings
        const Settings = require('./models/Settings');
        await Settings.initializeDefaults();
        console.log('✅ Default settings initialized');
        
        // Create default admin if none exists
        const Admin = require('./models/Admin');
        const adminCount = await Admin.countDocuments();
        if (adminCount === 0) {
            const defaultAdmin = new Admin({
                username: 'admin',
                email: 'admin@50rsgame.com',
                password: 'admin123',
                role: 'super_admin',
                profile: {
                    firstName: 'Super',
                    lastName: 'Admin'
                }
            });
            
            await defaultAdmin.save();
            console.log('✅ Default admin created (username: admin, password: admin123)');
        }
        
    } catch (error) {
        console.error('❌ Database connection error:', error.message);
        process.exit(1);
    }
};

module.exports = connectDB;
