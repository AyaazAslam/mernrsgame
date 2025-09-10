const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const adminSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minlength: 3,
        maxlength: 30
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true,
        minlength: 6
    },
    role: {
        type: String,
        enum: ['super_admin', 'admin', 'moderator'],
        default: 'admin'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    lastLogin: {
        type: Date
    },
    loginAttempts: {
        type: Number,
        default: 0
    },
    lockUntil: {
        type: Date
    },
    profile: {
        firstName: {
            type: String,
            trim: true
        },
        lastName: {
            type: String,
            trim: true
        },
        phone: {
            type: String,
            trim: true
        },
        avatar: {
            type: String
        }
    },
    permissions: {
        canManageUsers: {
            type: Boolean,
            default: true
        },
        canManageWinners: {
            type: Boolean,
            default: true
        },
        canManageSettings: {
            type: Boolean,
            default: true
        },
        canViewReports: {
            type: Boolean,
            default: true
        }
    }
}, {
    timestamps: true
});

// Indexes
adminSchema.index({ username: 1 });
adminSchema.index({ email: 1 });
adminSchema.index({ isActive: 1 });

// Virtual for full name
adminSchema.virtual('fullName').get(function() {
    if (this.profile.firstName && this.profile.lastName) {
        return `${this.profile.firstName} ${this.profile.lastName}`;
    }
    return this.username;
});

// Virtual for account lock status
adminSchema.virtual('isLocked').get(function() {
    return !!(this.lockUntil && this.lockUntil > Date.now());
});

// Pre-save middleware to hash password
adminSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    
    try {
        const salt = await bcrypt.genSalt(12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Method to compare password
adminSchema.methods.comparePassword = async function(candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

// Method to increment login attempts
adminSchema.methods.incLoginAttempts = function() {
    // If we have a previous lock that has expired, restart at 1
    if (this.lockUntil && this.lockUntil < Date.now()) {
        return this.updateOne({
            $unset: { lockUntil: 1 },
            $set: { loginAttempts: 1 }
        });
    }
    
    const updates = { $inc: { loginAttempts: 1 } };
    
    // Lock account after 5 failed attempts for 2 hours
    if (this.loginAttempts + 1 >= 5 && !this.isLocked) {
        updates.$set = { lockUntil: Date.now() + 2 * 60 * 60 * 1000 }; // 2 hours
    }
    
    return this.updateOne(updates);
};

// Method to reset login attempts
adminSchema.methods.resetLoginAttempts = function() {
    return this.updateOne({
        $unset: { loginAttempts: 1, lockUntil: 1 }
    });
};

// Method to update last login
adminSchema.methods.updateLastLogin = function() {
    return this.updateOne({
        $set: { lastLogin: new Date() },
        $unset: { loginAttempts: 1, lockUntil: 1 }
    });
};

// Static method to authenticate
adminSchema.statics.authenticate = async function(username, password) {
    const admin = await this.findOne({
        $or: [{ username }, { email: username }],
        isActive: true
    });
    
    if (!admin) {
        throw new Error('Admin not found');
    }
    
    if (admin.isLocked) {
        throw new Error('Account is temporarily locked due to too many failed login attempts');
    }
    
    const isMatch = await admin.comparePassword(password);
    
    if (!isMatch) {
        await admin.incLoginAttempts();
        throw new Error('Invalid password');
    }
    
    // Reset login attempts on successful login
    await admin.resetLoginAttempts();
    await admin.updateLastLogin();
    
    return admin;
};

// Method to get admin activity
adminSchema.methods.getActivity = async function() {
    const Submission = require('./Submission');
    const Winner = require('./Winner');
    
    const submissions = await Submission.find({ verifiedBy: this._id }).countDocuments();
    const winners = await Winner.find({ announcedBy: this._id }).countDocuments();
    
    return {
        submissionsVerified: submissions,
        winnersAnnounced: winners,
        lastLogin: this.lastLogin,
        accountCreated: this.createdAt
    };
};

// Method to check permissions
adminSchema.methods.hasPermission = function(permission) {
    return this.permissions[permission] === true || this.role === 'super_admin';
};

module.exports = mongoose.model('Admin', adminSchema);
