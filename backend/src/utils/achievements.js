const { Achievement } = require('../models/Achievement')
const { HttpError } = require('./httpError')

/**
 * Check and award achievements to a user
 * Called after quiz, mission, or daily challenge completion
 */
async function checkAndAwardAchievements(user) {
  if (!user) return []

  const achievements = await Achievement.find({ active: true })
  const awardedBadges = []

  for (const achievement of achievements) {
    // Check if user already has this badge
    if (user.gamification.badges?.some((b) => b.badgeSlug === achievement.slug)) {
      continue
    }

    let shouldAward = false

    // Check achievement criteria
    switch (achievement.type) {
      case 'xp_threshold':
        shouldAward = user.gamification.xp >= achievement.criteria.xpRequired
        break

      case 'quiz_score':
        shouldAward = user.gamification.quizzesPassed >= achievement.criteria.quizzesRequired
        break

      case 'streak':
        shouldAward = user.gamification.streak >= achievement.criteria.streakDays
        break

      case 'missions_completed':
        shouldAward =
          user.gamification.completedMissions?.length >= achievement.criteria.missionsRequired
        break

      case 'level':
        shouldAward = user.gamification.level >= achievement.criteria.levelRequired
        break

      default:
        break
    }

    if (shouldAward) {
      // Award the badge
      if (!user.gamification.badges) {
        user.gamification.badges = []
      }

      user.gamification.badges.push({
        badgeSlug: achievement.slug,
        awardedAt: new Date(),
        type: achievement.type,
      })

      awardedBadges.push({
        slug: achievement.slug,
        title: achievement.title,
        description: achievement.description,
        icon: achievement.icon,
      })
    }
  }

  if (awardedBadges.length > 0) {
    await user.save()
  }

  return awardedBadges
}

/**
 * Update user level based on XP
 */
function updateUserLevel(user) {
  if (!user) return false
  // Level progression: Every 1000 XP = 1 level
  const xpPerLevel = 1000
  const newLevel = Math.floor(user.gamification.xp / xpPerLevel) + 1
  const levelChanged = newLevel !== user.gamification.level
  user.gamification.level = newLevel
  return levelChanged
}

/**
 * Check and update user streaks based on last activity
 */
function updateStreaks(user) {
  if (!user) return

  const lastActivityDate = user.gamification.lastActivityDate
    ? new Date(user.gamification.lastActivityDate)
    : null
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  if (!lastActivityDate) {
    // First activity ever
    user.gamification.lastActivityDate = new Date()
    user.gamification.streak = 1
    return
  }

  const lastActivityDay = new Date(lastActivityDate)
  lastActivityDay.setHours(0, 0, 0, 0)

  const dayDifference = Math.floor((today - lastActivityDay) / (1000 * 60 * 60 * 24))

  if (dayDifference === 0) {
    // Same day - don't change streak
    return
  }

  if (dayDifference === 1) {
    // Consecutive day - increase streak
    user.gamification.streak = (user.gamification.streak || 0) + 1
  } else if (dayDifference > 1) {
    // Streak broken
    user.gamification.streak = 1
  }

  user.gamification.lastActivityDate = new Date()
}

module.exports = {
  checkAndAwardAchievements,
  updateUserLevel,
  updateStreaks,
}
