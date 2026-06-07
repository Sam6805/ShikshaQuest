const express = require('express')
const { Mission } = require('../models/Mission')
const { User } = require('../models/User')
const { requireAuth } = require('../middleware/auth')
const { checkAndAwardAchievements, updateUserLevel, updateStreaks } = require('../utils/achievements')

const router = express.Router()

// GET all missions
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const missions = await Mission.find({ active: true }).sort({ difficulty: 1 })
    res.json(missions)
  } catch (error) {
    next(error)
  }
})

// GET mission by slug
router.get('/:slug', requireAuth, async (req, res, next) => {
  try {
    const mission = await Mission.findOne({ slug: req.params.slug, active: true })
    if (!mission) {
      return res.status(404).json({ error: 'Mission not found' })
    }
    res.json(mission)
  } catch (error) {
    next(error)
  }
})

// POST complete mission
router.post('/:slug/complete', requireAuth, async (req, res, next) => {
  try {
    const { answers, score } = req.body // score: percentage (0-100)

    if (!answers || score === undefined) {
      return res.status(400).json({ error: 'Missing answers or score' })
    }

    const mission = await Mission.findOne({ slug: req.params.slug, active: true })
    if (!mission) {
      return res.status(404).json({ error: 'Mission not found' })
    }

    const user = await User.findById(req.user.id)
    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    // Check if mission already completed
    const alreadyCompleted = user.gamification.completedMissions.some(
      (m) => m.missionSlug === mission.slug,
    )

    let xpGain = mission.xpReward
    let coinGain = mission.coinReward

    // Bonus if first completion
    if (!alreadyCompleted) {
      user.gamification.completedMissions.push({
        missionSlug: mission.slug,
        completedAt: new Date(),
        score: score,
      })

      // Add XP and coins
      user.gamification.xp += xpGain
      user.gamification.coins += coinGain

      // Update level
      updateUserLevel(user)

      // Update streaks
      updateStreaks(user)

      await user.save()

      // Check for achievements
      const newBadges = await checkAndAwardAchievements(user)

      res.json({
        success: true,
        xpGained: xpGain,
        coinsGained: coinGain,
        totalXP: user.gamification.xp,
        totalCoins: user.gamification.coins,
        message: 'Mission completed! Village problem solved!',
        newBadges: newBadges || [],
      })
    } else {
      // Replay: smaller reward (50% of original)
      const replayXP = Math.floor(xpGain * 0.5)
      const replayCoins = Math.floor(coinGain * 0.5)

      user.gamification.xp += replayXP
      user.gamification.coins += replayCoins

      // Update level
      updateUserLevel(user)

      // Update streaks
      updateStreaks(user)

      await user.save()

      // Check for achievements
      const newBadges = await checkAndAwardAchievements(user)

      res.json({
        success: true,
        xpGained: replayXP,
        coinsGained: replayCoins,
        totalXP: user.gamification.xp,
        totalCoins: user.gamification.coins,
        message: 'Mission replay completed! (Reduced rewards)',
        isReplay: true,
        newBadges: newBadges || [],
      })
    }
  } catch (error) {
    next(error)
  }
})

module.exports = router
