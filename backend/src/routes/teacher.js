const express = require('express')
const { requireAuth, requireRole } = require('../middleware/auth')
const { User } = require('../models/User')
const { QuizResult } = require('../models/QuizResult')
const { Progress } = require('../models/Progress')

const router = express.Router()

/**
 * GET /api/teacher/students
 * Get all students for teacher dashboard
 */
router.get('/teacher/students', requireAuth, requireRole(['teacher', 'admin']), async (req, res, next) => {
  try {
    const students = await User.find({ role: 'student' })
      .select({ name: 1, email: 1, 'profile.grade': 1, 'gamification.xp': 1, 'gamification.coins': 1, 'gamification.level': 1, createdAt: 1 })
      .sort({ createdAt: -1 })
      .limit(500)

    res.json({
      students: students.map(s => ({
        id: String(s._id),
        name: s.name,
        email: s.email,
        grade: s.profile?.grade ?? 0,
        xp: s.gamification?.xp ?? 0,
        coins: s.gamification?.coins ?? 0,
        level: s.gamification?.level ?? 1,
        joinedAt: s.createdAt,
      })),
    })
  } catch (err) {
    next(err)
  }
})

/**
 * GET /api/teacher/student/:studentId/progress
 * Get detailed progress for a specific student
 */
router.get('/teacher/student/:studentId/progress', requireAuth, requireRole(['teacher', 'admin']), async (req, res, next) => {
  try {
    const { studentId } = req.params

    const student = await User.findById(studentId).select({ name: 1, 'gamification': 1 })
    if (!student) return res.status(404).json({ message: 'Student not found' })

    const quizResults = await QuizResult.find({ userId: studentId })
      .sort({ createdAt: -1 })
      .limit(50)
      .select({ quizId: 1, score: 1, total: 1, createdAt: 1 })

    const progress = await Progress.find({ userId: studentId })
      .select({ subject: 1, percent: 1, status: 1, completedAt: 1 })

    res.json({
      student: {
        id: String(student._id),
        name: student.name,
        xp: student.gamification?.xp ?? 0,
        coins: student.gamification?.coins ?? 0,
        level: student.gamification?.level ?? 1,
        badges: student.gamification?.badges ?? [],
      },
      quizResults: quizResults.map(r => ({
        score: r.score,
        total: r.total,
        percentage: Math.round((r.score / r.total) * 100),
        attemptedAt: r.createdAt,
      })),
      progress: progress.map(p => ({
        subject: p.subject,
        completion: p.percent,
        status: p.status,
        completedAt: p.completedAt,
      })),
    })
  } catch (err) {
    next(err)
  }
})

/**
 * GET /api/teacher/dashboard-stats
 * Get dashboard statistics for teacher
 */
router.get('/teacher/dashboard-stats', requireAuth, requireRole(['teacher', 'admin']), async (req, res, next) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' })

    const [statsAgg] = await QuizResult.aggregate([
      {
        $group: {
          _id: null,
          totalAttempts: { $sum: 1 },
          avgScore: { $avg: { $multiply: [{ $divide: ['$score', '$total'] }, 100] } },
        },
      },
    ])

    const [progressStats] = await Progress.aggregate([
      {
        $group: {
          _id: '$subject',
          avgCompletion: { $avg: '$percent' },
          completedCount: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
        },
      },
    ])

    const topStudents = await User.find({ role: 'student' })
      .sort({ 'gamification.xp': -1 })
      .limit(5)
      .select({ name: 1, 'gamification.xp': 1, 'gamification.coins': 1, 'gamification.level': 1 })

    res.json({
      totalStudents,
      quizStats: {
        totalAttempts: statsAgg?.totalAttempts ?? 0,
        avgScore: Math.round(statsAgg?.avgScore ?? 0),
      },
      progressBySubject: progressStats || [],
      topStudents: topStudents.map(s => ({
        name: s.name,
        xp: s.gamification?.xp ?? 0,
        level: s.gamification?.level ?? 1,
      })),
    })
  } catch (err) {
    next(err)
  }
})

module.exports = { router }
