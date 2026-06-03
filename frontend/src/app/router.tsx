import React from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { RequireRole } from '../components/auth/RequireRole'
import { LandingPage } from '../pages/LandingPage'
import { LoginPage } from '../pages/LoginPage'
import { RegisterPage } from '../pages/RegisterPage'
import { DashboardPage } from '../pages/DashboardPage'
import { LessonsPage } from '../pages/LessonsPage'
import { LessonPlayerPage } from '../pages/LessonPlayerPage'
import { QuizzesPage } from '../pages/QuizzesPage'
import { QuizPlayerPage } from '../pages/QuizPlayerPage'
import { GamesPage } from '../pages/GamesPage'
import { MathMazeGamePage } from '../pages/games/MathMazeGamePage'
import { AnalyticsPage } from '../pages/AnalyticsPage'
import { SettingsPage } from '../pages/SettingsPage'
import { OfflineDownloadsPage } from '../pages/OfflineDownloadsPage'
import { UnauthorizedPage } from '../pages/UnauthorizedPage'
import { StudentDashboard } from '../pages/student/StudentDashboard'
import { TeacherDashboard } from '../pages/teacher/TeacherDashboard'
import { AdminDashboard } from '../pages/admin/AdminDashboard'
import AvatarSelection from '../components/gamification/AvatarSelection'
import VillageView from '../components/gamification/VillageView'
import LearningMap from '../components/gamification/LearningMap'

export const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/unauthorized', element: <UnauthorizedPage /> },

  {
    element: <AppShell />,
    children: [
      {
        element: <RequireRole allow={['student', 'teacher', 'admin']} />,
        children: [
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/lessons', element: <LessonsPage /> },
          { path: '/lessons/:lessonId', element: <LessonPlayerPage /> },
          { path: '/quizzes', element: <QuizzesPage /> },
          { path: '/quizzes/:quizId', element: <QuizPlayerPage /> },
          { path: '/games', element: <GamesPage /> },
          { path: '/games/math-maze', element: <MathMazeGamePage /> },
          { path: '/games/:gameId', element: <MathMazeGamePage /> },
          { path: '/analytics', element: <AnalyticsPage /> },
          { path: '/settings', element: <SettingsPage /> },
          { path: '/offline', element: <OfflineDownloadsPage /> },

          { path: '/choose-avatar', element: <AvatarSelection /> },
          { path: '/village', element: <VillageView /> },
          { path: '/learning-map', element: <LearningMap /> },
          { path: '/missions', element: <LearningMap /> },

          { path: '/student', element: <StudentDashboard /> },
          {
            element: <RequireRole allow={['teacher', 'admin']} />,
            children: [{ path: '/teacher', element: <TeacherDashboard /> }],
          },
          {
            element: <RequireRole allow={['admin']} />,
            children: [{ path: '/admin', element: <AdminDashboard /> }],
          },
        ],
      },
    ],
  },
])

