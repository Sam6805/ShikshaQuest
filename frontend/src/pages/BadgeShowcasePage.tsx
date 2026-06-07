import React, { useState, useEffect } from 'react'
import { useAuth } from '../features/auth/authContext'
import { apiFetch } from '../services/api'

interface Badge {
  slug: string
  awardedAt: string
  title: Record<string, string>
  description: Record<string, string>
  icon: string
  type: string
}

interface Achievement {
  slug: string
  title: Record<string, string>
  description: Record<string, string>
  icon: string
  type: string
  criteria: any
  earned: boolean
}

export const BadgeShowcasePage: React.FC = () => {
  const { user } = useAuth()
  const [userBadges, setUserBadges] = useState<Badge[]>([])
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<'earned' | 'all'>('earned')

  const language = user?.profile?.preferredLanguage || 'en'

  useEffect(() => {
    fetchBadgesAndAchievements()
  }, [])

  const fetchBadgesAndAchievements = async () => {
    try {
      setLoading(true)
      const [badgesRes, achievementsRes, statsRes] = await Promise.all([
        apiFetch<any>('/user/badges', { method: 'GET' }),
        apiFetch<any>('/user/achievements', { method: 'GET' }),
        apiFetch<any>('/user/stats', { method: 'GET' }),
      ])

      setUserBadges(badgesRes.badges || [])
      setAchievements(achievementsRes.achievements || [])
      setStats(statsRes)
      setError(null)
    } catch (err: any) {
      setError(err.message || 'Failed to load badges')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  const earnedAchievements = achievements.filter((a) => a.earned)
  const unearnedAchievements = achievements.filter((a) => !a.earned)
  const displayAchievements = filter === 'earned' ? earnedAchievements : achievements

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Achievement Showcase</h1>
        <p className="text-lg text-gray-600">Your collection of earned badges and milestones</p>
      </div>

      {/* Stats Section */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-6 text-white">
            <p className="text-sm opacity-80 mb-1">Total Badges</p>
            <p className="text-3xl font-bold">{stats.badgesEarned}</p>
          </div>
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg p-6 text-white">
            <p className="text-sm opacity-80 mb-1">Level</p>
            <p className="text-3xl font-bold">{stats.level}</p>
          </div>
          <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-lg p-6 text-white">
            <p className="text-sm opacity-80 mb-1">XP</p>
            <p className="text-3xl font-bold">{stats.xp}</p>
          </div>
          <div className="bg-gradient-to-br from-pink-500 to-pink-600 rounded-lg p-6 text-white">
            <p className="text-sm opacity-80 mb-1">Streak</p>
            <p className="text-3xl font-bold">{stats.streak} days</p>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6">
          <p className="font-bold">Error</p>
          <p>{error}</p>
        </div>
      )}

      {/* Earned Badges Section */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">🏆 Earned Badges ({earnedAchievements.length})</h2>
        {earnedAchievements.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {earnedAchievements.map((achievement) => (
              <div key={achievement.slug} className="bg-white rounded-lg shadow-lg p-4 text-center transform hover:scale-105 transition">
                <div className="text-5xl mb-3">{achievement.icon}</div>
                <h3 className="font-bold text-sm mb-1">{achievement.title[language] || achievement.title.en}</h3>
                <p className="text-xs text-gray-600">{achievement.description[language] || achievement.description.en}</p>
                <div className="mt-2 inline-block bg-green-100 text-green-800 text-xs font-semibold px-2 py-1 rounded">
                  Earned ✓
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-gray-100 rounded-lg">
            <p className="text-gray-600 text-lg">No badges earned yet. Start learning to earn badges!</p>
          </div>
        )}
      </div>

      {/* Filter Section */}
      <div className="mb-6 flex justify-center gap-4">
        <button
          onClick={() => setFilter('earned')}
          className={`px-6 py-2 rounded-lg font-bold transition ${
            filter === 'earned' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
          }`}
        >
          Earned Badges ({earnedAchievements.length})
        </button>
        <button
          onClick={() => setFilter('all')}
          className={`px-6 py-2 rounded-lg font-bold transition ${
            filter === 'all' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
          }`}
        >
          All Badges ({achievements.length})
        </button>
      </div>

      {/* All Achievements Section */}
      {filter === 'all' && (
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">🎯 All Achievements</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {achievements.map((achievement) => (
              <div
                key={achievement.slug}
                className={`rounded-lg p-4 text-center transition ${
                  achievement.earned
                    ? 'bg-white shadow-lg transform hover:scale-105'
                    : 'bg-gray-200 opacity-60 grayscale'
                }`}
              >
                <div className={`text-5xl mb-3 ${achievement.earned ? '' : 'opacity-50'}`}>{achievement.icon}</div>
                <h3 className="font-bold text-sm mb-1">{achievement.title[language] || achievement.title.en}</h3>
                <p className="text-xs text-gray-600 mb-2">{achievement.description[language] || achievement.description.en}</p>

                {achievement.earned ? (
                  <div className="inline-block bg-green-100 text-green-800 text-xs font-semibold px-2 py-1 rounded">
                    ✓ Earned
                  </div>
                ) : (
                  <div className="inline-block bg-gray-300 text-gray-700 text-xs font-semibold px-2 py-1 rounded">
                    Locked
                  </div>
                )}

                {achievement.criteria && (
                  <div className="mt-2 text-xs text-gray-600">
                    <p className="font-semibold">Requirements:</p>
                    {achievement.type === 'xp_threshold' && <p>Get {achievement.criteria.xpRequired} XP</p>}
                    {achievement.type === 'quiz_score' && <p>Pass {achievement.criteria.quizzesRequired} quizzes</p>}
                    {achievement.type === 'streak' && <p>Achieve {achievement.criteria.streakDays} day streak</p>}
                    {achievement.type === 'missions_completed' && <p>Complete {achievement.criteria.missionsRequired} missions</p>}
                    {achievement.type === 'level' && <p>Reach level {achievement.criteria.levelRequired}</p>}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
