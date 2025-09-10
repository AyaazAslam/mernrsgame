const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { createServer } = require('http');
const { Server } = require('socket.io');
const path = require('path');
require('dotenv').config();

// Import routes
const adminRoutes = require('./routes/admin');
const publicRoutes = require('./routes/public');

// Import models
const Submission = require('./models/Submission');
const Winner = require('./models/Winner');
const Admin = require('./models/Admin');
const Settings = require('./models/Settings');

const app = express();
const server = createServer(app);
const io = new Server(server, {
    cors: {
        origin: ["http://localhost:3000", "http://127.0.0.1:5500", "file://"],
        methods: ["GET", "POST"]
    }
});

// Middleware
app.use(helmet());
app.use(cors({
    origin: ["http://localhost:3000", "http://127.0.0.1:5500", "file://"],
    credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Serve static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/frontend-user', express.static(path.join(__dirname, '../frontend-user')));
app.use('/frontend-admin', express.static(path.join(__dirname, '../frontend-admin')));

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/50rsgame', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => console.log('✅ Connected to MongoDB'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Routes
app.use('/api/admin', adminRoutes);
app.use('/api/public', publicRoutes);

// Serve frontend pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend-user/index.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend-admin/index.html'));
});

// Socket.io for real-time updates
io.on('connection', (socket) => {
    console.log('🔌 User connected:', socket.id);

    // Join admin room
    socket.on('join-admin', () => {
        socket.join('admin');
        console.log('👤 Admin joined');
    });

    // Join user room
    socket.on('join-user', () => {
        socket.join('user');
        console.log('👤 User joined');
    });

    // Handle countdown updates
    socket.on('update-countdown', async (data) => {
        try {
            await Settings.findOneAndUpdate(
                { key: 'countdown_end_time' },
                { value: data.endTime },
                { upsert: true }
            );
            
            // Broadcast to all users
            io.to('user').emit('countdown-updated', data);
            console.log('⏰ Countdown updated:', data);
        } catch (error) {
            console.error('Error updating countdown:', error);
        }
    });

    // Handle winner announcements
    socket.on('announce-winner', async (data) => {
        try {
            const winner = new Winner({
                ticketType: data.ticketType,
                month: data.month,
                winnerName: data.winnerName,
                announcedBy: data.announcedBy
            });
            
            await winner.save();
            
            // Broadcast to all users
            io.to('user').emit('winner-announced', data);
            console.log('🏆 Winner announced:', data);
        } catch (error) {
            console.error('Error announcing winner:', error);
        }
    });

    // Handle prize image updates
    socket.on('update-prize-image', async (data) => {
        try {
            await Settings.findOneAndUpdate(
                { key: `prize_image_${data.ticketType}` },
                { value: data.imageUrl },
                { upsert: true }
            );
            
            // Broadcast to all users
            io.to('user').emit('prize-image-updated', data);
            console.log('🖼️ Prize image updated:', data);
        } catch (error) {
            console.error('Error updating prize image:', error);
        }
    });

    // Handle bank details updates
    socket.on('update-bank-details', async (data) => {
        try {
            await Settings.findOneAndUpdate(
                { key: 'bank_details' },
                { value: data },
                { upsert: true }
            );
            
            // Broadcast to all users
            io.to('user').emit('bank-details-updated', data);
            console.log('🏦 Bank details updated:', data);
        } catch (error) {
            console.error('Error updating bank details:', error);
        }
    });

    socket.on('disconnect', () => {
        console.log('🔌 User disconnected:', socket.id);
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📱 Frontend: http://localhost:${PORT}`);
    console.log(`🔧 Admin: http://localhost:${PORT}/admin`);
    console.log(`📊 API: http://localhost:${PORT}/api`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('🛑 SIGTERM received, shutting down gracefully');
    server.close(() => {
        console.log('✅ Process terminated');
        mongoose.connection.close();
    });
});

module.exports = { app, io };
