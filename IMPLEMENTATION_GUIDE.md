# STEMQuest Backend Integration Guide

## 📋 Overview

Your STEMQuest frontend has been successfully integrated with a fully functional Node.js + Express + MongoDB backend with complete authentication and role-based access control.

## ✅ What Was Implemented

### 1. **Authentication System**
- ✅ JWT-based authentication
- ✅ Bcrypt password hashing
- ✅ User registration endpoint
- ✅ User login endpoint
- ✅ Protected routes with middleware

### 2. **Role-Based Access Control (RBAC)**
- ✅ Student role
- ✅ Teacher role
- ✅ Role-based redirects after login

### 3. **Demo Data**
The following demo accounts have been seeded:

#### **Students** (8 total)
| Name | Email | Password | XP | Progress | Quiz Score |
|------|-------|----------|-----|----------|------------|
| Ashita Rathod | ashita@stemquest.com | student123 | 180 | 92% | 19/20 |
| Tanmyee Chandajkar | tanmyee@stemquest.com | student123 | 170 | 88% | 18/20 |
| Venkatesh Machanwar | venkatesh@stemquest.com | student123 | 165 | 85% | 17/20 |
| Vaibhav Paike | vaibhav@stemquest.com | student123 | 150 | 80% | 16/20 |
| Bhakti Jadhav | bhakti@stemquest.com | student123 | 145 | 78% | 15/20 |
| Rudrayani Delmade | rudrayani@stemquest.com | student123 | 140 | 75% | 15/20 |
| Shrija Bodhankar | shrija@stemquest.com | student123 | 130 | 72% | 14/20 |
| Manasvi Udawant | manasvi@stemquest.com | student123 | 120 | 68% | 13/20 |

#### **Teachers** (2 total)
| Name | Email | Password |
|------|-------|----------|
| Jayshree Wadje | jayshree@stemquest.com | teacher123 |
| Manisha Manjramkar | manisha@stemquest.com | teacher123 |

### 4. **API Endpoints**

#### **Authentication**
- `POST /api/auth/register` - Register new student/teacher
- `POST /api/auth/login` - Login user (returns JWT token)
- `GET /api/auth/me` - Get current user data (protected)

#### **Leaderboard**
- `GET /api/leaderboard` - Get top 25 students sorted by XP (protected)

#### **Teacher Routes**
- `GET /api/teacher/students` - List all students (protected, teacher-only)
- `GET /api/teacher/student/:studentId/progress` - Get student progress details (protected, teacher-only)
- `GET /api/teacher/dashboard-stats` - Get dashboard statistics (protected, teacher-only)

#### **Quiz Routes**
- `GET /api/quizzes` - List all quizzes (protected)
- `GET /api/quizzes/:slug` - Get specific quiz (protected)
- `POST /api/quizzes/:slug/submit` - Submit quiz answers (protected)

#### **Lesson Routes**
- `GET /api/lessons` - List all lessons (protected)
- `GET /api/lessons/:slug` - Get specific lesson (protected)

### 5. **Frontend Pages Updated**

#### **LoginPage** (`src/pages/LoginPage.tsx`)
- ✅ Updated demo credentials
- ✅ Role-based redirect (Student → /dashboard, Teacher → /teacher)
- ✅ JWT token handling

#### **RegisterPage** (`src/pages/RegisterPage.tsx`)
- ✅ Added role selection dropdown (Student/Teacher)
- ✅ Form submission with role parameter
- ✅ Clear placeholder text

#### **StudentDashboard** (`src/pages/student/StudentDashboard.tsx`)
- ✅ Fetches real user data from `/auth/me`
- ✅ Displays real XP, coins, level from database
- ✅ Shows real leaderboard ranking
- ✅ Calculates user's rank dynamically

#### **TeacherDashboard** (`src/pages/teacher/TeacherDashboard.tsx`)
- ✅ Fetches dashboard stats from `/teacher/dashboard-stats`
- ✅ Displays total students
- ✅ Shows quiz statistics
- ✅ Lists all students from `/teacher/students`
- ✅ Allows viewing individual student progress

#### **AnalyticsPage** (`src/pages/AnalyticsPage.tsx`)
- ✅ Displays global leaderboard
- ✅ Shows user's rank and XP
- ✅ Real data from `/leaderboard` endpoint
- ✅ Removed unused i18n import

#### **QuizzesPage** (`src/pages/QuizzesPage.tsx`)
- ✅ Fetches quiz list from `/quizzes`
- ✅ Real quiz data with XP rewards

#### **QuizPlayerPage** (`src/pages/QuizPlayerPage.tsx`)
- ✅ Quiz submission to `/quizzes/:slug/submit`
- ✅ XP and coin rewards on submission
- ✅ Offline sync support

#### **LessonPlayerPage** (`src/pages/LessonPlayerPage.tsx`)
- ✅ Fetches lessons from `/lessons/:lessonId`
- ✅ Links to associated quizzes

### 6. **Backend Files Created/Updated**

#### **Seed Data** (`backend/src/seed/seedData.js`)
- ✅ 8 students with realistic demo data
- ✅ 2 teachers
- ✅ 5 quizzes (Math, Science, Logic)
- ✅ 4 lessons with content in English, Hindi, Marathi

#### **Models** (`backend/src/models/`)
- User model with gamification stats
- Quiz model with multi-language support
- Lesson model with media support
- Quiz results tracking
- Progress tracking

#### **Routes** (`backend/src/routes/`)
- Auth routes (register, login, me)
- Leaderboard routes
- Teacher routes (students, progress, stats)
- Quiz routes (list, get, submit)
- Lesson routes

#### **Middleware** (`backend/src/middleware/`)
- JWT authentication middleware
- Role-based access control
- Input validation with Zod

#### **Database** (`backend/src/db/`)
- MongoDB connection with in-memory option for testing
- Set to use in-memory MongoDB by default (USE_INMEMORY_MONGO=true)

## 🚀 Quick Start

### Starting the Project

Both servers should already be running:

**Backend API**: http://localhost:4000  
**Frontend**: http://localhost:5173

### Testing the System

#### **As a Student:**
1. Go to http://localhost:5173/login
2. Enter: `ashita@stemquest.com` / `student123`
3. Click Login
4. You'll be redirected to Student Dashboard
5. View your XP, progress, and leaderboard rank

#### **As a Teacher:**
1. Go to http://localhost:5173/login
2. Enter: `jayshree@stemquest.com` / `teacher123`
3. Click Login
4. You'll be redirected to Teacher Dashboard
5. View all students and their progress

#### **Register New Student:**
1. Go to http://localhost:5173/register
2. Fill in name, email, password
3. Select "Student" role
4. Click Register
5. You'll be redirected to login

#### **Register New Teacher:**
1. Go to http://localhost:5173/register
2. Fill in name, email, password
3. Select "Teacher" role
4. Click Register
5. You'll be redirected to login

## 📊 Data Flow

```
Frontend (React + Vite)
    ↓
    → Sends requests with JWT token
    ↓
Backend (Express.js)
    ↓
    → JWT Middleware validates token
    → Role middleware checks permissions
    ↓
MongoDB (In-Memory or Atlas)
    ↓
    → Stores/retrieves user, quiz, lesson data
    ↓
Returns JSON response
    ↓
Frontend updates UI with real data
```

## 🔐 Security Features

- ✅ Passwords hashed with bcryptjs (salt rounds: 10)
- ✅ JWT tokens for stateless authentication
- ✅ Role-based access control middleware
- ✅ Input validation with Zod schemas
- ✅ CORS protection configured
- ✅ Rate limiting on API endpoints
- ✅ HTTP-only considerations for token storage

## 📱 Features

### Student Features
- ✅ View personal stats (XP, coins, level)
- ✅ Take quizzes and see results
- ✅ View leaderboard ranking
- ✅ Access lessons
- ✅ Offline support (PWA)
- ✅ Progress tracking

### Teacher Features
- ✅ View all students list
- ✅ See student progress
- ✅ View quiz scores
- ✅ Dashboard statistics
- ✅ Analyze class performance

### Admin Features
- All teacher features (with admin role)
- Data management capabilities

## 🗄️ Database Schema

### User Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  role: 'student' | 'teacher' | 'admin',
  passwordHash: String,
  profile: {
    grade: Number,
    language: 'en' | 'hi' | 'mr',
    avatarId: String
  },
  gamification: {
    xp: Number,
    coins: Number,
    level: Number,
    streakDays: Number,
    lastActiveDate: String,
    badges: [String]
  },
  createdAt: Date,
  updatedAt: Date
}
```

### Quiz Collection
```javascript
{
  _id: ObjectId,
  subject: String,
  gradeMin: Number,
  gradeMax: Number,
  difficulty: 'easy' | 'medium' | 'hard',
  slug: String (unique),
  title: { en, hi, mr },
  questions: [...],
  xpReward: Number,
  coinReward: Number,
  published: Boolean
}
```

### QuizResult Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  quizId: ObjectId,
  score: Number,
  total: Number,
  answers: [Number],
  timeSpentSec: Number,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔧 Environment Variables

File: `backend/.env`
```
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/stemquest
USE_INMEMORY_MONGO=true
JWT_SECRET=change_me_in_production
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
```

## 📁 Project Structure

```
stemquest/
├── backend/
│   ├── src/
│   │   ├── app.js           # Express app setup
│   │   ├── server.js        # Server entry point
│   │   ├── config/
│   │   │   └── env.js       # Environment variables
│   │   ├── db/
│   │   │   └── connect.js   # Database connection
│   │   ├── middleware/
│   │   │   ├── auth.js      # JWT and role middleware
│   │   │   ├── validate.js  # Input validation
│   │   │   ├── errorHandler.js
│   │   │   └── notFound.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Quiz.js
│   │   │   ├── Lesson.js
│   │   │   ├── QuizResult.js
│   │   │   ├── Progress.js
│   │   │   └── ... (other models)
│   │   ├── routes/
│   │   │   ├── auth.js      # Auth endpoints
│   │   │   ├── quizzes.js   # Quiz endpoints
│   │   │   ├── lessons.js   # Lesson endpoints
│   │   │   ├── leaderboard.js
│   │   │   ├── teacher.js   # Teacher endpoints
│   │   │   └── ... (other routes)
│   │   ├── utils/
│   │   │   └── httpError.js
│   │   └── seed/
│   │       ├── seed.js
│   │       └── seedData.js  # Demo data
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── app/
│   │   │   ├── router.tsx   # React Router config
│   │   │   └── providers/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   │   └── RequireRole.tsx
│   │   │   └── layout/
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   ├── student/
│   │   │   │   └── StudentDashboard.tsx
│   │   │   ├── teacher/
│   │   │   │   └── TeacherDashboard.tsx
│   │   │   ├── AnalyticsPage.tsx
│   │   │   ├── QuizzesPage.tsx
│   │   │   ├── QuizPlayerPage.tsx
│   │   │   └── ... (other pages)
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   │   └── authContext.tsx
│   │   │   └── offline/
│   │   ├── services/
│   │   │   └── api.ts       # API client
│   │   └── ...
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

## 🐛 Troubleshooting

### Backend not starting?
- Check if port 4000 is already in use
- Ensure MongoDB is accessible or USE_INMEMORY_MONGO=true is set
- Check console for error messages

### Frontend not loading?
- Check if backend is running on port 4000
- Verify CORS_ORIGIN in backend .env matches frontend URL
- Check browser console for errors

### Login not working?
- Verify credentials are correct
- Check that backend seed data has been initialized
- Check network tab in browser dev tools for 401/403 errors

### Quiz submission failing?
- Ensure user is authenticated (valid JWT token)
- Check that quiz slug is correct
- Verify answer indices match quiz questions

## 🚀 Future Enhancements

Consider implementing:
- Real MongoDB Atlas connection
- Email verification for registration
- Password reset functionality
- More detailed analytics
- Lesson progress tracking
- Badge/achievement system
- Chat/messaging for teacher-student
- Performance reports
- Export functionality

## 📞 Support

For issues or questions, refer to:
- Backend console logs
- Browser console (F12)
- Network tab in DevTools
- This guide

## ✨ Summary

Your STEMQuest application now has:
- ✅ Full authentication system
- ✅ Role-based access control
- ✅ Real MongoDB data integration
- ✅ 8 student accounts with realistic stats
- ✅ 2 teacher accounts for testing
- ✅ All frontend pages connected to backend APIs
- ✅ Leaderboard, quizzes, lessons fully functional
- ✅ Demo data with 5 quizzes and 4 lessons

**The UI remains unchanged** - all dummy data has been replaced with real data from MongoDB.

Both servers are running and ready for testing!
