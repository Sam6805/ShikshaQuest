const express = require('express')
const { z } = require('zod')
const { requireAuth } = require('../middleware/auth')
const { validate } = require('../middleware/validate')
const { HttpError } = require('../utils/httpError')
const { checkAndAwardAchievements, updateUserLevel, updateStreaks } = require('../utils/achievements')
const { Quiz } = require('../models/Quiz')
const { QuizResult } = require('../models/QuizResult')
const { User } = require('../models/User')

const router = express.Router()

router.get('/quizzes', requireAuth, async (req, res, next) => {
  try {
    const grade = Number(req.query.grade ?? req.user.profile?.grade ?? 7)
    const subject = req.query.subject

    const q = {
      published: true,
      gradeMin: { $lte: grade },
      gradeMax: { $gte: grade },
      ...(subject ? { subject } : {}),
    }

    const quizzes = await Quiz.find(q)
      .sort({ createdAt: -1 })
      .select({ questions: 0 })
      .limit(200)
    res.json({ quizzes })
  } catch (err) {
    next(err)
  }
})

router.get(
  '/quizzes/:slug',
  requireAuth,
  validate({ params: z.object({ slug: z.string().min(1).max(120) }) }),
  async (req, res, next) => {
    try {
      const quiz = await Quiz.findOne({ slug: req.params.slug, published: true })
      if (!quiz) return res.status(404).json({ message: 'Quiz not found' })
      res.json({ quiz })
    } catch (err) {
      next(err)
    }
  },
)

router.post(
  '/quizzes/:slug/submit',
  requireAuth,
  validate({
    params: z.object({ slug: z.string().min(1).max(120) }),
    body: z.object({
      answers: z.array(z.number().int().min(0)).max(200),
      timeSpentSec: z.number().int().min(0).max(60 * 60).optional(),
      offlineAttemptId: z.string().min(1).max(100).optional(),
    }),
  }),
  async (req, res, next) => {
    try {
      const quiz = await Quiz.findOne({ slug: req.params.slug, published: true })
      if (!quiz) throw new HttpError(404, 'Quiz not found')

      const { answers, timeSpentSec, offlineAttemptId } = req.body
      const total = quiz.questions.length
      const score = quiz.questions.reduce((acc, q, idx) => {
        const a = answers[idx]
        return acc + (a === q.answerIndex ? 1 : 0)
      }, 0)

      // idempotency for offline sync
      if (offlineAttemptId) {
        const exists = await QuizResult.findOne({ userId: req.user._id, offlineAttemptId })
        if (exists) {
          return res.json({ ok: true, score: exists.score, total: exists.total, alreadyApplied: true })
        }
      }

      await QuizResult.create({
        userId: req.user._id,
        quizId: quiz._id,
        answers,
        score,
        total,
        timeSpentSec: timeSpentSec ?? 0,
        offlineAttemptId: offlineAttemptId ?? null,
        syncedFromOffline: Boolean(offlineAttemptId),
      })

      // basic gamification rewards
      const xpDelta = Math.round((quiz.xpReward ?? 30) * (score / Math.max(total, 1)))
      const coinDelta = score === total ? quiz.coinReward ?? 10 : Math.floor((quiz.coinReward ?? 10) / 2)

      const user = await User.findById(req.user._id)
      user.gamification.xp += xpDelta
      user.gamification.coins += coinDelta

      // Count quizzes passed
      if (score === total) {
        user.gamification.quizzesPassed = (user.gamification.quizzesPassed || 0) + 1
      }

      // Update level based on XP
      updateUserLevel(user)

      // Update streaks
      updateStreaks(user)

      await user.save()

      // Check for achievements
      const newBadges = await checkAndAwardAchievements(user)

      res.json({ ok: true, score, total, xpDelta, coinDelta, newBadges: newBadges || [] })
    } catch (err) {
      next(err)
    }
  },
)

module.exports = { router }

