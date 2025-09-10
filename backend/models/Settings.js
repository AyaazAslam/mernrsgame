const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
    key: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    value: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },
    description: {
        type: String,
        trim: true
    },
    category: {
        type: String,
        enum: ['countdown', 'bank', 'prize', 'general', 'email', 'social'],
        default: 'general'
    },
    isPublic: {
        type: Boolean,
        default: false
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Admin'
    },
    lastUpdated: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Indexes
settingsSchema.index({ key: 1 });
settingsSchema.index({ category: 1 });
settingsSchema.index({ isPublic: 1 });

// Pre-save middleware to update lastUpdated
settingsSchema.pre('save', function(next) {
    this.lastUpdated = new Date();
    next();
});

// Static method to get setting by key
settingsSchema.statics.getSetting = async function(key, defaultValue = null) {
    const setting = await this.findOne({ key });
    return setting ? setting.value : defaultValue;
};

// Static method to set setting
settingsSchema.statics.setSetting = async function(key, value, description = '', category = 'general', updatedBy = null) {
    return this.findOneAndUpdate(
        { key },
        {
            value,
            description,
            category,
            updatedBy,
            lastUpdated: new Date()
        },
        { upsert: true, new: true }
    );
};

// Static method to get all public settings
settingsSchema.statics.getPublicSettings = async function() {
    const settings = await this.find({ isPublic: true });
    const result = {};
    settings.forEach(setting => {
        result[setting.key] = setting.value;
    });
    return result;
};

// Static method to get settings by category
settingsSchema.statics.getByCategory = async function(category) {
    return this.find({ category }).sort({ key: 1 });
};

// Static method to get all settings for admin
settingsSchema.statics.getAllSettings = async function() {
    return this.find().sort({ category: 1, key: 1 });
};

// Method to get formatted value
settingsSchema.methods.getFormattedValue = function() {
    switch (this.category) {
        case 'countdown':
            return new Date(this.value).toISOString();
        case 'bank':
            return typeof this.value === 'object' ? this.value : JSON.parse(this.value);
        case 'prize':
            return this.value;
        default:
            return this.value;
    }
};

// Static method to initialize default settings
settingsSchema.statics.initializeDefaults = async function() {
    const defaultSettings = [
        {
            key: 'countdown_end_time',
            value: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
            description: 'Countdown end time for the lottery',
            category: 'countdown',
            isPublic: true
        },
        {
            key: 'bank_details',
            value: {
                bankName: 'HBL Bank',
                accountTitle: '50 Rs Game Official',
                accountNumber: '1234567890123456'
            },
            description: 'Bank account details for payments',
            category: 'bank',
            isPublic: true
        },
        {
            key: 'prize_image_pkr10',
            value: '/assets/default-prize.png',
            description: 'Prize image for PKR 10 tickets',
            category: 'prize',
            isPublic: true
        },
        {
            key: 'prize_image_pkr50',
            value: '/assets/default-prize.png',
            description: 'Prize image for PKR 50 tickets',
            category: 'prize',
            isPublic: true
        },
        {
            key: 'instagram_link',
            value: 'https://instagram.com/50rsgame',
            description: 'Instagram social media link',
            category: 'social',
            isPublic: true
        },
        {
            key: 'website_title',
            value: '50 Rs Game - Pakistan Official Website',
            description: 'Website title',
            category: 'general',
            isPublic: true
        },
        {
            key: 'max_tickets_per_user',
            value: 3,
            description: 'Maximum tickets a user can buy',
            category: 'general',
            isPublic: true
        },
        {
            key: 'ticket_prices',
            value: {
                pkr10: 10,
                pkr50: 50
            },
            description: 'Ticket prices',
            category: 'general',
            isPublic: true
        },
        {
            key: 'winner_announcement_day',
            value: 30,
            description: 'Day of month when winners are announced',
            category: 'general',
            isPublic: true
        }
    ];

    for (const setting of defaultSettings) {
        await this.setSetting(
            setting.key,
            setting.value,
            setting.description,
            setting.category
        );
    }
};

module.exports = mongoose.model('Settings', settingsSchema);
