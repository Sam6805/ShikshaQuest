const express = require('express')
const { requireAuth, requireRole } = require('../middleware/auth')
const { User } = require('../models/User')
const { Achievement } = require('../models/Achievement')

const router = express.Router()

// GET user's profile with badges
router.get('/profile', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select([
      'name',
      'email',
      'profile',
      'gamification',
      'role',
      'selectedAvatarId',
      'villageId',
      'createdAt',
      'updatedAt',
    ])

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profile: user.profile,
        gamification: {
          xp: user.gamification?.xp || 0,
          coins: user.gamification?.coins || 0,
          level: user.gamification?.level || 1,
          streak: user.gamification?.streak || 0,
          badges: user.gamification?.badges || [],
          completedMissions: user.gamification?.completedMissions || [],
          quizzesPassed: user.gamification?.quizzesPassed || 0,
        },
        selectedAvatarId: user.selectedAvatarId,
        villageId: user.villageId,
        createdAt: user.createdAt,
      },
    })
  } catch (error) {
    next(error)
  }
})

// GET user's badges with details
router.get('/badges', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    const badgeSlugs = user.gamification?.badges?.map((b) => b.badgeSlug) || []

    // Get all badge details
    const badges = await Achievement.find({ slug: { $in: badgeSlugs } })

    const userBadgesWithDates = user.gamification.badges.map((b) => {
      const badgeDetail = badges.find((bd) => bd.slug === b.badgeSlug)
      return {
        slug: b.badgeSlug,
        awardedAt: b.awardedAt,
        title: badgeDetail?.title || {},
        description: badgeDetail?.description || {},
        icon: badgeDetail?.icon || '🏆',
        type: b.type,
      }
    })

    res.json({
      badges: userBadgesWithDates,
      totalBadges: userBadgesWithDates.length,
    })
  } catch (error) {
    next(error)
  }
})

// GET user's gamification stats
router.get('/stats', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    const stats = {
      xp: user.gamification?.xp || 0,
      coins: user.gamification?.coins || 0,
      level: user.gamification?.level || 1,
      streak: user.gamification?.streak || 0,
      missionsCompleted: user.gamification?.completedMissions?.length || 0,
      quizzesPassed: user.gamification?.quizzesPassed || 0,
      badgesEarned: user.gamification?.badges?.length || 0,
      lastActivityDate: user.gamification?.lastActivityDate,
    }

    res.json(stats)
  } catch (error) {
    next(error)
  }
})

// GET all achievements (for display in shops/catalogs)
router.get('/achievements', requireAuth, async (req, res, next) => {
  try {
    const achievements = await Achievement.find({ active: true }).select([
      'slug',
      'title',
      'description',
      'icon',
      'type',
      'criteria',
    ])

    // Get user's earned badges
    const user = await User.findById(req.user.id)
    const earnedSlugs = user.gamification?.badges?.map((b) => b.badgeSlug) || []

    const achievementsWithStatus = achievements.map((a) => ({
      slug: a.slug,
      title: a.title,
      description: a.description,
      icon: a.icon,
      type: a.type,
      criteria: a.criteria,
      earned: earnedSlugs.includes(a.slug),
    }))

    res.json({ achievements: achievementsWithStatus })
  } catch (error) {
    next(error)
  }
})

module.exports = { router }
