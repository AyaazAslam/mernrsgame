const express = require('express');
const multer = require('multer');
const path = require('path');
const { body, validationResult } = require('express-validator');

const Submission = require('../models/Submission');
const Winner = require('../models/Winner');
const Settings = require('../models/Settings');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../uploads'));
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|pdf/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only image files (JPEG, PNG) and PDF files are allowed'));
        }
    }
});

// Get public settings (countdown, bank details, prize images, etc.)
router.get('/settings', async (req, res) => {
    try {
        const settings = await Settings.getPublicSettings();
        res.json({
            success: true,
            data: settings
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching settings',
            error: error.message
        });
    }
});

// Get countdown information
router.get('/countdown', async (req, res) => {
    try {
        const endTime = await Settings.getSetting('countdown_end_time');
        const now = new Date();
        const distance = endTime ? new Date(endTime).getTime() - now.getTime() : 0;

        res.json({
            success: true,
            data: {
                endTime: endTime,
                isActive: distance > 0,
                timeRemaining: distance > 0 ? distance : 0
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching countdown',
            error: error.message
        });
    }
});

// Get bank details
router.get('/bank-details', async (req, res) => {
    try {
        const bankDetails = await Settings.getSetting('bank_details', {
            bankName: 'HBL Bank',
            accountTitle: '50 Rs Game Official',
            accountNumber: '1234567890123456'
        });

        res.json({
            success: true,
            data: bankDetails
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching bank details',
            error: error.message
        });
    }
});

// Get prize images
router.get('/prize-images', async (req, res) => {
    try {
        const pkr10Image = await Settings.getSetting('prize_image_pkr10', '/assets/default-prize.png');
        const pkr50Image = await Settings.getSetting('prize_image_pkr50', '/assets/default-prize.png');

        res.json({
            success: true,
            data: {
                pkr10: pkr10Image,
                pkr50: pkr50Image
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching prize images',
            error: error.message
        });
    }
});

// Get winners
router.get('/winners', async (req, res) => {
    try {
        const { month, year } = req.query;
        let winners;

        if (month) {
            winners = await Winner.getByMonth(month, year);
        } else {
            winners = await Winner.getCurrentYearWinners();
        }

        res.json({
            success: true,
            data: winners
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching winners',
            error: error.message
        });
    }
});

// Submit lottery entry
router.post('/submit-entry', upload.single('transactionImage'), [
    body('userName').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
    body('userEmail').isEmail().withMessage('Valid email is required'),
    body('userPhone').trim().isLength({ min: 10 }).withMessage('Valid phone number is required'),
    body('ticketType').isIn(['pkr10', 'pkr50']).withMessage('Invalid ticket type'),
    body('ticketQuantity').isInt({ min: 1, max: 3 }).withMessage('Ticket quantity must be between 1 and 3'),
    body('totalAmount').isNumeric().withMessage('Total amount must be a number')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Transaction proof image is required'
            });
        }

        const {
            userName,
            userEmail,
            userPhone,
            ticketType,
            ticketQuantity,
            totalAmount,
            invoiceNumber
        } = req.body;

        // Check if countdown is still active
        const endTime = await Settings.getSetting('countdown_end_time');
        if (endTime && new Date(endTime) <= new Date()) {
            return res.status(400).json({
                success: false,
                message: 'Lottery countdown has ended'
            });
        }

        // Check if user has already submitted maximum tickets
        const existingSubmissions = await Submission.find({
            userEmail,
            status: { $in: ['pending', 'verified'] }
        });

        const totalUserTickets = existingSubmissions.reduce((sum, sub) => sum + sub.ticketQuantity, 0);
        if (totalUserTickets + parseInt(ticketQuantity) > 3) {
            return res.status(400).json({
                success: false,
                message: 'You have already reached the maximum limit of 3 tickets'
            });
        }

        // Create submission
        const submission = new Submission({
            invoiceNumber: invoiceNumber || `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            userName,
            userEmail,
            userPhone,
            ticketType,
            ticketQuantity: parseInt(ticketQuantity),
            totalAmount: parseInt(totalAmount),
            transactionImage: `/uploads/${req.file.filename}`
        });

        await submission.save();

        res.json({
            success: true,
            message: 'Entry submitted successfully',
            data: {
                invoiceNumber: submission.invoiceNumber,
                submissionDate: submission.submissionDate
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error submitting entry',
            error: error.message
        });
    }
});

// Get submission status
router.get('/submission-status/:invoiceNumber', async (req, res) => {
    try {
        const submission = await Submission.findOne({
            invoiceNumber: req.params.invoiceNumber
        }).select('invoiceNumber status submissionDate notes');

        if (!submission) {
            return res.status(404).json({
                success: false,
                message: 'Submission not found'
            });
        }

        res.json({
            success: true,
            data: submission
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching submission status',
            error: error.message
        });
    }
});

// Get lottery statistics (public)
router.get('/stats', async (req, res) => {
    try {
        const [submissionStats, winnerStats] = await Promise.all([
            Submission.getStats(),
            Winner.getStats()
        ]);

        res.json({
            success: true,
            data: {
                totalTickets: submissionStats.totalTickets,
                totalUsers: submissionStats.totalSubmissions,
                totalRevenue: submissionStats.totalRevenue,
                totalWinners: winnerStats.totalWinners,
                totalPrizeDistributed: winnerStats.totalPrizeDistributed
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching statistics',
            error: error.message
        });
    }
});

// Health check endpoint
router.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'API is running',
        timestamp: new Date().toISOString()
    });
});

module.exports = router;
