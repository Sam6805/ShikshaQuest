const express = require('express')
const { requireAuth, requireRole } = require('../middleware/auth')
const { QuizResult } = require('../models/QuizResult')
const { Progress } = require('../models/Progress')

const router = express.Router()

router.get('/analytics/teacher/overview', requireAuth, requireRole(['teacher', 'admin']), async (req, res, next) => {
  try {
    // Minimal starter analytics. Later: filter by class/school, add cohorts, trends, weak skills, exports.
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

    const [quizAgg] = await QuizResult.aggregate([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: null,
          avgScorePct: { $avg: { $multiply: [{ $divide: ['$score', '$total'] }, 100] } },
          attempts: { $sum: 1 },
        },
      },
    ])

    const [progressAgg] = await Progress.aggregate([
      { $match: { updatedAt: { $gte: since } } },
      {
        $group: {
          _id: '$subject',
          completionAvg: { $avg: '$percent' },
          students: { $addToSet: '$userId' },
        },
      },
      {
        $project: {
          subject: '$_id',
          completionAvg: 1,
          studentsCount: { $size: '$students' },
        },
      },
    ])

    res.json({
      windowDays: 7,
      quiz: {
        avgScorePct: quizAgg?.avgScorePct ? Math.round(quizAgg.avgScorePct) : 0,
        attempts: quizAgg?.attempts ?? 0,
      },
      progressBySubject: progressAgg,
    })
  } catch (err) {
    next(err)
  }
})

module.exports = { router }

