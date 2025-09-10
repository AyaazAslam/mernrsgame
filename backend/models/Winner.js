const mongoose = require('mongoose');

const winnerSchema = new mongoose.Schema({
    ticketType: {
        type: String,
        required: true,
        enum: ['pkr10', 'pkr50']
    },
    month: {
        type: String,
        required: true,
        enum: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
    },
    year: {
        type: Number,
        required: true,
        default: () => new Date().getFullYear()
    },
    winnerName: {
        type: String,
        required: true,
        trim: true
    },
    winnerEmail: {
        type: String,
        trim: true,
        lowercase: true
    },
    winnerPhone: {
        type: String,
        trim: true
    },
    prizeAmount: {
        type: Number,
        required: true
    },
    announcedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Admin',
        required: true
    },
    announcedDate: {
        type: Date,
        default: Date.now
    },
    isClaimed: {
        type: Boolean,
        default: false
    },
    claimedDate: {
        type: Date
    },
    claimNotes: {
        type: String,
        trim: true
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Indexes
winnerSchema.index({ ticketType: 1, month: 1, year: 1 });
winnerSchema.index({ announcedDate: -1 });
winnerSchema.index({ isActive: 1 });

// Virtual for ticket type display
winnerSchema.virtual('ticketTypeDisplay').get(function() {
    return this.ticketType === 'pkr10' ? 'PKR 10' : 'PKR 50';
});

// Virtual for formatted announcement date
winnerSchema.virtual('formattedDate').get(function() {
    return this.announcedDate.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
});

// Method to get winners by month and year
winnerSchema.statics.getByMonth = async function(month, year = new Date().getFullYear()) {
    return this.find({
        month: month.toUpperCase(),
        year: year,
        isActive: true
    }).sort({ announcedDate: -1 });
};

// Method to get all winners for current year
winnerSchema.statics.getCurrentYearWinners = async function() {
    const currentYear = new Date().getFullYear();
    return this.find({
        year: currentYear,
        isActive: true
    }).sort({ month: 1, announcedDate: -1 });
};

// Method to get winner statistics
winnerSchema.statics.getStats = async function() {
    const stats = await this.aggregate([
        {
            $match: { isActive: true }
        },
        {
            $group: {
                _id: {
                    ticketType: '$ticketType',
                    month: '$month'
                },
                count: { $sum: 1 },
                totalPrizeAmount: { $sum: '$prizeAmount' }
            }
        },
        {
            $group: {
                _id: null,
                totalWinners: { $sum: '$count' },
                totalPrizeDistributed: { $sum: '$totalPrizeAmount' },
                byTicketType: {
                    $push: {
                        ticketType: '$_id.ticketType',
                        month: '$_id.month',
                        count: '$count',
                        totalPrizeAmount: '$totalPrizeAmount'
                    }
                }
            }
        }
    ]);

    return stats[0] || {
        totalWinners: 0,
        totalPrizeDistributed: 0,
        byTicketType: []
    };
};

// Method to check if winner already exists for month and ticket type
winnerSchema.statics.checkExistingWinner = async function(ticketType, month, year = new Date().getFullYear()) {
    const existing = await this.findOne({
        ticketType,
        month: month.toUpperCase(),
        year,
        isActive: true
    });
    return !!existing;
};

module.exports = mongoose.model('Winner', winnerSchema);
