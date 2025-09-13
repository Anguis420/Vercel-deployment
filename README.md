# Tutoring Center Scheduler

A comprehensive web-based scheduling platform designed for tutoring centers. Built with React frontend and Node.js/Express backend, featuring role-based access control, appointment management, student tracking, and real-time scheduling capabilities.

## 🚀 Live Demo

[Deploy to Vercel](https://vercel.com/new/clone?repository-url=https://github.com/your-username/tutoring-center-scheduler)

## ✨ Features

### 🔐 Authentication & Authorization
- JWT-based authentication with secure token storage
- Role-based access control (Admin, Teacher, Parent)
- Password hashing using bcryptjs
- Protected routes based on user roles

### 👥 User Management
- Multi-role support with specific features for each role
- User registration and profile management
- Teacher-specific features: subjects, qualifications, hourly rates
- Availability management for teachers

### 🎓 Student Management
- Student profiles with academic information
- Parent-student relationships
- Emergency contact information
- Learning preferences and style tracking

### 📅 Appointment System
- Appointment creation with teacher and student selection
- Time slot management based on teacher availability
- Status tracking: scheduled, completed, cancelled, no-show
- Appointment editing and cancellation

### ⏰ Schedule Management
- Teacher schedule creation with recurring patterns
- Time slot availability management
- Subject-specific scheduling
- Timezone support for different regions

### 📊 Dashboard System
- Role-specific dashboards for different user types
- Statistics and analytics
- Quick actions for common tasks
- Recent activity tracking

## 🛠️ Technology Stack

### Backend
- **Runtime**: Node.js (v18+)
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: Helmet, CORS, express-rate-limit
- **Validation**: express-validator

### Frontend
- **Framework**: React 18
- **Routing**: React Router DOM
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Forms**: React Hook Form
- **Notifications**: React Hot Toast
- **Date Handling**: Moment.js

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/tutoring-center-scheduler.git
   cd tutoring-center-scheduler
   ```

2. **Install dependencies**
   ```bash
   # Install backend dependencies
   npm install
   
   # Install frontend dependencies
   cd client
   npm install
   cd ..
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   MONGODB_URI=mongodb://localhost:27017/tutoring-scheduler
   JWT_SECRET=your-super-secret-jwt-key-here
   NODE_ENV=development
   PORT=5000
   CLIENT_URL=http://localhost:3000
   REACT_APP_API_URL=http://localhost:5000/api
   ```

4. **Start MongoDB**
   - Local: Start your MongoDB service
   - Atlas: Use your MongoDB Atlas connection string

5. **Seed the database**
   ```bash
   npm run seed
   ```

6. **Start the development servers**
   ```bash
   # Start both frontend and backend
   npm run dev
   
   # Or start them separately
   npm run server    # Backend only
   npm run client    # Frontend only
   ```

7. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000/api

## 🔑 Demo Login Credentials

After seeding the database, you can use these credentials:

- **Admin**: admin@tutoring.com / admin123
- **Teacher**: john.teacher@tutoring.com / teacher123
- **Parent**: parent1@email.com / parent123

## 📱 User Roles & Permissions

### Admin
- Full access to all features
- User management (create, edit, delete users)
- View all appointments and schedules
- System administration

### Teacher
- Manage their own schedules
- View and update their appointments
- Access student information for their appointments
- Update their profile and availability

### Parent
- View and manage their children's appointments
- Book new appointments
- Manage student profiles
- View available schedules

## 🗄️ Database Schema

### User Model
- Personal information (name, email, phone)
- Role-based fields (admin, teacher, parent)
- Teacher-specific fields (subjects, qualifications, hourly rate)
- Availability schedules

### Student Model
- Academic information (grade, subjects)
- Parent relationship
- Emergency contact information
- Learning preferences

### Appointment Model
- Student and teacher references
- Date, time, and duration
- Status tracking
- Notes and comments

### Schedule Model
- Teacher availability
- Recurring patterns
- Subject-specific scheduling
- Timezone support

## 🚀 Deployment

### Vercel Deployment

1. **Connect your repository to Vercel**
   - Go to [Vercel](https://vercel.com)
   - Import your GitHub repository

2. **Configure environment variables**
   - Add all environment variables in Vercel dashboard
   - Make sure to use your production MongoDB URI

3. **Deploy**
   - Vercel will automatically build and deploy your application
   - The `vercel.json` configuration handles routing

### Manual Deployment

1. **Build the frontend**
   ```bash
   cd client
   npm run build
   cd ..
   ```

2. **Deploy to your preferred platform**
   - Heroku, Railway, DigitalOcean, etc.
   - Make sure to set all environment variables

## 🧪 Testing

```bash
# Run backend tests
npm test

# Run frontend tests
cd client
npm test
```

## 📁 Project Structure

```
tutoring-center-scheduler/
├── client/                     # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/         # Reusable components
│   │   ├── contexts/           # React contexts
│   │   ├── pages/              # Page components
│   │   └── App.js             # Main app component
│   └── package.json
├── models/                     # Database models
├── routes/                     # API routes
├── middleware/                 # Express middleware
├── utils/                      # Utility functions
├── scripts/                    # Database scripts
├── tests/                      # Test files
├── server.js                   # Main server file
├── vercel.json                # Vercel configuration
└── package.json
```

## 🔧 Available Scripts

- `npm start` - Start production server
- `npm run dev` - Start development servers
- `npm run server` - Start backend only
- `npm run client` - Start frontend only
- `npm run build` - Build frontend for production
- `npm test` - Run tests
- `npm run seed` - Seed database with demo data

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [React](https://reactjs.org/) for the frontend framework
- [Express.js](https://expressjs.com/) for the backend framework
- [MongoDB](https://www.mongodb.com/) for the database
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [Lucide React](https://lucide.dev/) for icons

## 📞 Support

If you have any questions or need help, please:
- Open an issue on GitHub
- Contact the development team
- Check the documentation

---

Made with ❤️ for tutoring centers worldwide
