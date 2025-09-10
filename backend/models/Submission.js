const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
    invoiceNumber: {
        type: String,
        required: true,
        unique: true
    },
    userName: {
        type: String,
        required: true,
        trim: true
    },
    userEmail: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },
    userPhone: {
        type: String,
        required: true,
        trim: true
    },
    ticketType: {
        type: String,
        required: true,
        enum: ['pkr10', 'pkr50']
    },
    ticketQuantity: {
        type: Number,
        required: true,
        min: 1,
        max: 3
    },
    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },
    transactionImage: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'verified', 'rejected'],
        default: 'pending'
    },
    submissionDate: {
        type: Date,
        default: Date.now
    },
    verifiedDate: {
        type: Date
    },
    verifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Admin'
    },
    notes: {
        type: String,
        trim: true
    }
}, {
    timestamps: true
});

// Indexes for better performance
submissionSchema.index({ userEmail: 1 });
submissionSchema.index({ ticketType: 1 });
submissionSchema.index({ status: 1 });
submissionSchema.index({ submissionDate: -1 });

// Virtual for ticket type display
submissionSchema.virtual('ticketTypeDisplay').get(function() {
    return this.ticketType === 'pkr10' ? 'PKR 10' : 'PKR 50';
});

// Virtual for formatted submission date
submissionSchema.virtual('formattedDate').get(function() {
    return this.submissionDate.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
});

// Method to get submission statistics
submissionSchema.statics.getStats = async function() {
    const stats = await this.aggregate([
        {
            $group: {
                _id: null,
                totalTickets: { $sum: '$ticketQuantity' },
                totalRevenue: { $sum: '$totalAmount' },
                totalSubmissions: { $sum: 1 },
                pkr10Tickets: {
                    $sum: {
                        $cond: [{ $eq: ['$ticketType', 'pkr10'] }, '$ticketQuantity', 0]
                    }
                },
                pkr50Tickets: {
                    $sum: {
                        $cond: [{ $eq: ['$ticketType', 'pkr50'] }, '$ticketQuantity', 0]
                    }
                },
                pkr10Revenue: {
                    $sum: {
                        $cond: [{ $eq: ['$ticketType', 'pkr10'] }, '$totalAmount', 0]
                    }
                },
                pkr50Revenue: {
                    $sum: {
                        $cond: [{ $eq: ['$ticketType', 'pkr50'] }, '$totalAmount', 0]
                    }
                }
            }
        }
    ]);

    return stats[0] || {
        totalTickets: 0,
        totalRevenue: 0,
        totalSubmissions: 0,
        pkr10Tickets: 0,
        pkr50Tickets: 0,
        pkr10Revenue: 0,
        pkr50Revenue: 0
    };
};

// Method to get recent submissions
submissionSchema.statics.getRecent = async function(limit = 10) {
    return this.find()
        .sort({ submissionDate: -1 })
        .limit(limit)
        .select('userName ticketType ticketQuantity totalAmount submissionDate status');
};

// Method to get submissions by date range
submissionSchema.statics.getByDateRange = async function(startDate, endDate) {
    return this.find({
        submissionDate: {
            $gte: new Date(startDate),
            $lte: new Date(endDate)
        }
    }).sort({ submissionDate: -1 });
};

module.exports = mongoose.model('Submission', submissionSchema);
