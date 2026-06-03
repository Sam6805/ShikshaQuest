const express = require('express')
const { DailyChallenge } = require('../models/DailyChallenge')
const { User } = require('../models/User')
const { authenticate } = require('../middleware/auth')

const router = express.Router()

// Helper: Get today's date as YYYY-MM-DD
const getTodayString = () => {
  const today = new Date()
  return today.toISOString().split('T')[0]
}

// GET today's challenge
router.get('/today', authenticate, async (req, res, next) => {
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
router.get('/', authenticate, async (req, res, next) => {
  try {
    const challenges = await DailyChallenge.find({ active: true }).sort({ date: -1 }).limit(30)
    res.json(challenges)
  } catch (error) {
    next(error)
  }
})

// POST complete daily challenge
router.post('/complete', authenticate, async (req, res, next) => {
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

    // Check if last active date was yesterday (maintain streak)
    if (user.gamification.lastActiveDate === yesterday) {
      user.gamification.streakDays += 1
      xpGain = Math.floor(xpGain * challenge.streakMultiplier)
    } else if (user.gamification.lastActiveDate !== today) {
      user.gamification.streakDays = 1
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

    await user.save()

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
      streakDays: user.gamification.streakDays,
      totalXP: user.gamification.xp,
      totalCoins: user.gamification.coins,
      message: `Daily challenge completed! ${user.gamification.streakDays}-day streak!`,
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
