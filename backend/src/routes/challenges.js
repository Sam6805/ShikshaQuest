const express = require('express')
const { DailyChallenge } = require('../models/DailyChallenge')
const { User } = require('../models/User')
const { requireAuth } = require('../middleware/auth')
const { checkAndAwardAchievements, updateUserLevel, updateStreaks } = require('../utils/achievements')

const router = express.Router()

// Helper: Get today's date as YYYY-MM-DD
const getTodayString = () => {
  const today = new Date()
  return today.toISOString().split('T')[0]
}

// GET today's challenge
router.get('/today', requireAuth, async (req, res, next) => {
  try {
    const today = getTodayString()
    let challenge = await DailyChallenge.findOne({ date: today, active: true })

    if (!challenge) {
      // Generate or fetch a challenge if none exists
      // For now, create a default one
      challenge = new DailyChallenge({
        date: today,
        title: { en: 'Daily Math Challenge', hi: 'दैनिक गणित चुनौती', mr: 'दैनिक गणित आव्हान' },
        description: { en: 'Solve this quick math problem', hi: 'इस तेज गणित समस्या को हल करें', mr: 'या द्रुत गणित समस्या सोडवा' },
        type: 'quick-math',
        difficulty: 1,
        content: { en: '2 + 2 = ?', hi: '2 + 2 = ?', mr: '2 + 2 = ?' },
        question: { en: 'What is 2 + 2?', hi: '2 + 2 क्या है?', mr: '2 + 2 काय आहे?' },
        options: [
          { label: '3', isCorrect: false },
          { label: '4', isCorrect: true },
          { label: '5', isCorrect: false },
          { label: '6', isCorrect: false },
        ],
        correctAnswer: '4',
        explanation: {
          en: '2 + 2 equals 4',
          hi: '2 + 2 बराबर 4 है',
          mr: '2 + 2 बरोबर 4 आहे',
        },
      })
      await challenge.save()
    }

    // Check if user already completed today's challenge
    const user = await User.findById(req.user.id)
    const completedToday = user.gamification.completedDailyChallenges.some(
      (c) => c.challengeDate === today,
    )

    res.json({
      ...challenge.toObject(),
      completedToday: completedToday,
    })
  } catch (error) {
    next(error)
  }
})

// GET all daily challenges
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const challenges = await DailyChallenge.find({ active: true }).sort({ date: -1 }).limit(30)
    res.json(challenges)
  } catch (error) {
    next(error)
  }
})

// POST complete daily challenge
router.post('/complete', requireAuth, async (req, res, next) => {
  try {
    const { date, score } = req.body // score: percentage (0-100)

    if (!date || score === undefined) {
      return res.status(400).json({ error: 'Missing date or score' })
    }

    const challenge = await DailyChallenge.findOne({ date: date, active: true })
    if (!challenge) {
      return res.status(404).json({ error: 'Challenge not found' })
    }

    const user = await User.findById(req.user.id)
    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    // Check if already completed today
    const alreadyCompleted = user.gamification.completedDailyChallenges.some(
      (c) => c.challengeDate === date,
    )

    if (alreadyCompleted) {
      return res.status(400).json({ error: 'Challenge already completed today' })
    }

    // Calculate XP with streak bonus
    let xpGain = challenge.xpReward
    const today = getTodayString()
    const yesterday = new Date(new Date().setDate(new Date().getDate() - 1))
      .toISOString()
      .split('T')[0]

    // Update streaks using the new utility
    updateStreaks(user)

    // If streak was maintained, apply bonus
    if (user.gamification.streak > 1) {
      xpGain = Math.floor(xpGain * challenge.streakMultiplier)
    }

    user.gamification.lastActiveDate = today

    // Record completion
    user.gamification.completedDailyChallenges.push({
      challengeDate: date,
      completedAt: new Date(),
      score: score,
    })

    user.gamification.xp += xpGain
    user.gamification.coins += challenge.coinReward

    // Update level
    updateUserLevel(user)

    await user.save()

    // Check for achievements
    const newBadges = await checkAndAwardAchievements(user)

    // Track completion
    challenge.completions.push({
      userId: user._id,
      score: score,
    })
    await challenge.save()

    res.json({
      success: true,
      xpGained: xpGain,
      coinsGained: challenge.coinReward,
      streakDays: user.gamification.streak,
      totalXP: user.gamification.xp,
      totalCoins: user.gamification.coins,
      message: `Daily challenge completed! ${user.gamification.streak}-day streak!`,
      newBadges: newBadges || [],
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
