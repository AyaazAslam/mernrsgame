module.exports = {
    // Server Configuration
    PORT: process.env.PORT || 3000,
    NODE_ENV: process.env.NODE_ENV || 'development',

    // Database Configuration
    MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/50rsgame',

    // JWT Configuration
    JWT_SECRET: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production',
    JWT_EXPIRES_IN: '24h',

    // File Upload Configuration
    MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
    UPLOAD_PATH: './uploads',
    ALLOWED_FILE_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'],

    // CORS Configuration
    CORS_ORIGINS: [
        'http://localhost:3000',
        'http://127.0.0.1:5500',
        'file://'
    ],

    // Rate Limiting
    RATE_LIMIT: {
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 100 // limit each IP to 100 requests per windowMs
    },

    // Default Settings
    DEFAULT_SETTINGS: {
        countdown_end_time: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        bank_details: {
            bankName: 'HBL Bank',
            accountTitle: '50 Rs Game Official',
            accountNumber: '1234567890123456'
        },
        max_tickets_per_user: 3,
        ticket_prices: {
            pkr10: 10,
            pkr50: 50
        },
        winner_announcement_day: 30
    }
};
