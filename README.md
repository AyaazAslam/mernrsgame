# 50 Rs Game - Pakistan Official Website

A complete, modern lottery/raffle game website with full-stack implementation including user interface, admin panel, and backend API.

## 🚀 Complete System Overview

### Frontend (User Interface)
- **Attractive Homepage**: "50 Rs Game" with "Pakistan Official Website" subtitle
- **3D Countdown Timer**: Real-time countdown with admin controls
- **Ticket System**: PKR 10 and PKR 50 ticket options with prize images
- **Invoice System**: Professional payment page with bank details
- **Success Page**: 3D animated confirmation with confetti effects
- **Winners Board**: Blackboard-style monthly winner display

### Frontend (Admin Panel)
- **Secure Login**: JWT-based authentication system
- **Dashboard**: Real-time statistics and system monitoring
- **Settings Management**: Bank details, countdown, prize images
- **Winner Management**: Announce and manage winners
- **Submission Management**: Review and verify user entries

### Backend (API & Database)
- **Express.js Server**: RESTful API with Socket.io for real-time updates
- **MongoDB Database**: Complete data models and relationships
- **File Upload System**: Image and document handling
- **Authentication**: JWT-based admin authentication
- **Real-time Updates**: WebSocket integration for live updates

## 📁 Complete File Structure

```
MERNRSGAME/
├── frontend-user/              # User Interface
│   ├── index.html             # Homepage
│   ├── buy.html               # Invoice & Payment
│   ├── success.html           # Success Confirmation
│   ├── winners.html           # Winners Display
│   ├── css/
│   │   ├── style.css          # Main styling
│   │   ├── invoice.css        # Invoice styling
│   │   └── success.css        # Success page 3D effects
│   ├── js/
│   │   ├── main.js            # Main functionality
│   │   ├── buy.js             # Invoice handling
│   │   └── success.js         # Success animations
│   └── assets/
│       └── default-prize.png  # Default prize image
│
├── frontend-admin/             # Admin Interface
│   ├── index.html             # Admin Login
│   ├── dashboard.html         # Admin Dashboard
│   ├── css/
│   │   └── admin.css          # Admin styling
│   └── js/
│       ├── login.js           # Authentication
│       └── dashboard.js       # Dashboard functionality
│
├── backend/                    # Backend API
│   ├── server.js              # Express server with Socket.io
│   ├── db.js                  # Database connection
│   ├── config.js              # Configuration
│   ├── package.json           # Dependencies
│   ├── routes/
│   │   ├── admin.js           # Admin API routes
│   │   └── public.js          # Public API routes
│   ├── models/
│   │   ├── Admin.js           # Admin user model
│   │   ├── Submission.js      # User submissions model
│   │   ├── Winner.js          # Winners model
│   │   └── Settings.js        # System settings model
│   └── uploads/               # File upload directory
│
└── README.md                  # This file
```

## 🛠️ Technologies Used

### Frontend
- **HTML5**: Semantic structure
- **CSS3**: Advanced styling with animations and 3D effects
- **JavaScript**: Interactive functionality and real-time updates
- **Font Awesome**: Icons
- **Google Fonts**: Orbitron and Poppins fonts

### Backend
- **Node.js**: Runtime environment
- **Express.js**: Web framework
- **MongoDB**: Database
- **Mongoose**: ODM for MongoDB
- **Socket.io**: Real-time communication
- **Multer**: File upload handling
- **JWT**: Authentication
- **Bcrypt**: Password hashing

## ✨ Key Features

### 1. User Experience
- **3D Countdown Timer**: Real-time countdown with admin controls
- **Ticket Selection**: PKR 10 and PKR 50 options with quantity selection
- **Professional Invoice**: Bank details, order summary, form validation
- **3D Success Page**: Animated confirmation with confetti effects
- **Winners Display**: Monthly blackboard-style winner announcements
- **Responsive Design**: Mobile-friendly across all devices

### 2. Admin Management
- **Secure Dashboard**: Real-time statistics and system monitoring
- **Countdown Control**: Start, stop, and set countdown timers
- **Winner Management**: Announce winners for each month and ticket type
- **Settings Management**: Update bank details, prize images, social links
- **Submission Review**: Verify and manage user entries
- **File Upload**: Handle prize images and transaction proofs

### 3. Backend Features
- **RESTful API**: Complete CRUD operations
- **Real-time Updates**: WebSocket integration for live updates
- **File Upload**: Secure image and document handling
- **Authentication**: JWT-based admin authentication
- **Data Validation**: Input validation and error handling
- **Database Models**: Complete data relationships and indexes

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- Modern web browser

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd mernrsgame
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Start MongoDB**
   ```bash
   # Make sure MongoDB is running on your system
   mongod
   ```

4. **Start the backend server**
   ```bash
   cd backend
   npm start
   # or for development
   npm run dev
   ```

5. **Access the application**
   - **User Interface**: http://localhost:3000
   - **Admin Panel**: http://localhost:3000/admin
   - **API**: http://localhost:3000/api

### Default Admin Credentials
- **Username**: admin
- **Password**: admin123

## 📊 API Endpoints

### Public Endpoints
- `GET /api/public/settings` - Get public settings
- `GET /api/public/countdown` - Get countdown information
- `GET /api/public/bank-details` - Get bank details
- `GET /api/public/prize-images` - Get prize images
- `GET /api/public/winners` - Get winners list
- `POST /api/public/submit-entry` - Submit lottery entry
- `GET /api/public/submission-status/:id` - Check submission status

### Admin Endpoints
- `POST /api/admin/login` - Admin login
- `GET /api/admin/stats` - Get dashboard statistics
- `GET /api/admin/submissions` - Get all submissions
- `PATCH /api/admin/submissions/:id/status` - Update submission status
- `GET /api/admin/winners` - Get all winners
- `POST /api/admin/winners` - Announce winner
- `GET /api/admin/settings` - Get all settings
- `PUT /api/admin/settings` - Update settings
- `POST /api/admin/upload-prize-image` - Upload prize image
- `PUT /api/admin/bank-details` - Update bank details
- `PUT /api/admin/countdown` - Update countdown

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the backend directory:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/50rsgame
JWT_SECRET=your-super-secret-jwt-key
```

### Database Models

#### Admin Model
- Username, email, password
- Role-based permissions
- Login attempt tracking
- Account lockout protection

#### Submission Model
- User details and contact information
- Ticket type and quantity
- Transaction proof upload
- Status tracking (pending, verified, rejected)

#### Winner Model
- Ticket type and month
- Winner information
- Prize amount and claim status
- Announcement tracking

#### Settings Model
- Countdown timer
- Bank details
- Prize images
- Social media links
- System configuration

## 🎯 Real-time Features

### WebSocket Events
- `countdown-updated` - Countdown timer changes
- `winner-announced` - New winner announcements
- `prize-image-updated` - Prize image updates
- `bank-details-updated` - Bank details changes

### Live Updates
- Countdown timer synchronization
- Winner announcements
- Prize image updates
- System status monitoring

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting on API endpoints
- File upload validation
- Input sanitization
- CORS protection
- Helmet.js security headers

## 📱 Mobile Responsiveness

- Responsive design for all screen sizes
- Touch-friendly interface
- Mobile-optimized forms
- Adaptive layouts

## 🎨 Design Features

- Modern gradient backgrounds
- 3D animations and effects
- Smooth transitions
- Interactive hover effects
- Confetti animations
- Professional invoice styling
- Blackboard-style winner display

## 🚀 Deployment

### Production Setup
1. Set up MongoDB Atlas or local MongoDB
2. Configure environment variables
3. Set up file storage (AWS S3, Google Cloud, etc.)
4. Configure domain and SSL certificates
5. Deploy to cloud platform (Heroku, Vercel, etc.)

### Docker Support
```dockerfile
# Dockerfile example
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 📈 Performance Features

- Database indexing for fast queries
- File upload optimization
- Real-time updates via WebSocket
- Responsive image loading
- Efficient data pagination
- Caching strategies

## 🧪 Testing

### Manual Testing
- User registration and submission flow
- Admin authentication and management
- Real-time updates
- File upload functionality
- Mobile responsiveness

### API Testing
Use tools like Postman or curl to test API endpoints:

```bash
# Test public settings
curl http://localhost:3000/api/public/settings

# Test admin login
curl -X POST http://localhost:3000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

## 🔄 Future Enhancements

- Email notifications
- SMS integration
- Payment gateway integration
- Advanced analytics
- Multi-language support
- Mobile app development
- Advanced admin features

## 📄 License

This project is for educational purposes.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For support and questions, please contact the development team.

---

**🎉 The complete 50 Rs Game lottery system is now ready for deployment and use!**
