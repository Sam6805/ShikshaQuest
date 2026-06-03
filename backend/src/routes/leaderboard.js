const express = require('express')
const { requireAuth } = require('../middleware/auth')
const { User } = require('../models/User')

const router = express.Router()

router.get('/leaderboard', requireAuth, async (req, res, next) => {
  try {
    const top = await User.find({ role: 'student' })
      .sort({ 'gamification.xp': -1, 'gamification.coins': -1 })
      .limit(25)
      .select({ name: 1, 'gamification.xp': 1, 'gamification.coins': 1, 'gamification.level': 1 })

    res.json({
      scope: 'global',
      entries: top.map((u) => ({
        userId: String(u._id),
        name: u.name,
        xp: u.gamification?.xp ?? 0,
        coins: u.gamification?.coins ?? 0,
        level: u.gamification?.level ?? 1,
      })),
    })
  } catch (err) {
    next(err)
  }
})

module.exports = { router }

