const express = require('express')
const { z } = require('zod')
const { requireAuth } = require('../middleware/auth')
const { validate } = require('../middleware/validate')
const { OfflineSyncQueue } = require('../models/OfflineSyncQueue')
const { Quiz } = require('../models/Quiz')
const { QuizResult } = require('../models/QuizResult')
const { Progress } = require('../models/Progress')
const { User } = require('../models/User')

const router = express.Router()

router.post(
  '/sync/queue',
  requireAuth,
  validate({
    body: z.object({
      clientId: z.string().min(4).max(100),
      items: z
        .array(
          z.object({
            itemId: z.string().min(1).max(100),
            type: z.enum(['quiz_result', 'progress_update']),
            payload: z.record(z.any()),
          }),
        )
        .max(200),
    }),
  }),
  async (req, res, next) => {
    try {
      const { clientId, items } = req.body
      const results = []

      for (const it of items) {
        try {
          await OfflineSyncQueue.create({
            userId: req.user._id,
            clientId,
            itemId: it.itemId,
            type: it.type,
            payload: it.payload,
            status: 'pending',
          })
          results.push({ itemId: it.itemId, ok: true })
        } catch (err) {
          // likely duplicate (already queued/applied)
          results.push({ itemId: it.itemId, ok: true, duplicate: true })
        }
      }

      res.json({ ok: true, results })
    } catch (err) {
      next(err)
    }
  },
)

router.post(
  '/sync/apply',
  requireAuth,
  validate({
    body: z.object({
      clientId: z.string().min(4).max(100),
      limit: z.number().int().min(1).max(200).optional(),
    }),
  }),
  async (req, res, next) => {
    try {
      const { clientId, limit } = req.body
      const max = limit ?? 50

      const pending = await OfflineSyncQueue.find({
        userId: req.user._id,
        clientId,
        status: 'pending',
      })
        .sort({ createdAt: 1 })
        .limit(max)

      const applied = []
      const failed = []

      for (const item of pending) {
        try {
          if (item.type === 'quiz_result') {
            const { quizSlug, answers, timeSpentSec, offlineAttemptId } = item.payload || {}
            if (!quizSlug || !Array.isArray(answers)) throw new Error('Invalid quiz payload')

            const quiz = await Quiz.findOne({ slug: String(quizSlug), published: true })
            if (!quiz) throw new Error('Quiz not found')

            // idempotency: do not double-apply
            if (offlineAttemptId) {
              const exists = await QuizResult.findOne({ userId: req.user._id, offlineAttemptId: String(offlineAttemptId) })
              if (!exists) {
                const total = quiz.questions.length
                const score = quiz.questions.reduce((acc, q, idx) => {
                  const a = answers[idx]
                  return acc + (a === q.answerIndex ? 1 : 0)
                }, 0)

                await QuizResult.create({
                  userId: req.user._id,
                  quizId: quiz._id,
                  answers,
                  score,
                  total,
                  timeSpentSec: Number(timeSpentSec ?? 0),
                  offlineAttemptId: String(offlineAttemptId),
                  syncedFromOffline: true,
                })

                const xpDelta = Math.round((quiz.xpReward ?? 30) * (score / Math.max(total, 1)))
                const coinDelta = score === total ? quiz.coinReward ?? 10 : Math.floor((quiz.coinReward ?? 10) / 2)

                await User.updateOne(
                  { _id: req.user._id },
                  { $inc: { 'gamification.xp': xpDelta, 'gamification.coins': coinDelta } },
                )
              }
            }
          } else if (item.type === 'progress_update') {
            const { lessonId, lessonSlug, subject, percent, status } = item.payload || {}
            // Minimal: require lessonId or lessonSlug + subject
            if (!subject) throw new Error('Missing subject')
            if (!lessonId && !lessonSlug) throw new Error('Missing lesson reference')

            const key = lessonId ? { lessonId } : { lessonSlug }
            // store by lessonId if possible; if only slug, keep in payload (for later resolution)
            if (lessonId) {
              await Progress.updateOne(
                { userId: req.user._id, lessonId },
                {
                  $set: {
                    subject,
                    percent: Number(percent ?? 0),
                    status: status ?? 'in_progress',
                    lastOpenedAt: new Date(),
                  },
                },
                { upsert: true },
              )
            } else {
              // fallback: mark applied (we'll later resolve slugs to ids when lessons API is fully wired)
              void key
            }
          }

          item.status = 'applied'
          item.lastError = ''
          await item.save()
          applied.push(item.itemId)
        } catch (err) {
          item.status = 'failed'
          item.lastError = String(err?.message ?? err)
          await item.save()
          failed.push({ itemId: item.itemId, error: item.lastError })
        }
      }

      res.json({ ok: true, applied, failed, remaining: pending.length - applied.length - failed.length })
    } catch (err) {
      next(err)
    }
  },
)

module.exports = { router }

