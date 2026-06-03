const express = require('express')
const { z } = require('zod')
const { requireAuth } = require('../middleware/auth')
const { validate } = require('../middleware/validate')
const { Lesson } = require('../models/Lesson')

const router = express.Router()

router.get('/lessons', requireAuth, async (req, res, next) => {
  try {
    const grade = Number(req.query.grade ?? req.user.profile?.grade ?? 7)
    const subject = req.query.subject

    const q = {
      published: true,
      gradeMin: { $lte: grade },
      gradeMax: { $gte: grade },
      ...(subject ? { subject } : {}),
    }

    const lessons = await Lesson.find(q).sort({ createdAt: -1 }).limit(200)
    res.json({ lessons })
  } catch (err) {
    next(err)
  }
})

router.get(
  '/lessons/:slug',
  requireAuth,
  validate({ params: z.object({ slug: z.string().min(1).max(120) }) }),
  async (req, res, next) => {
    try {
      const lesson = await Lesson.findOne({ slug: req.params.slug, published: true }).populate('quizId')
      if (!lesson) return res.status(404).json({ message: 'Lesson not found' })
      res.json({ lesson })
    } catch (err) {
      next(err)
    }
  },
)

module.exports = { router }

