import React, { useState, useEffect } from 'react'
import { useAuth } from '../../features/auth/authContext'
import { apiFetch } from '../../services/api'

export const StreakTracker: React.FC = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      setLoading(false)
      if (!user) return
      const response = await apiFetch('/user/stats', { method: 'GET' })
      setStats(response)
    } catch (err) {
      console.error('Failed to fetch stats:', err)
    }
  }

  if (!stats) {
    return null
  }

  const streakDays = stats.streak || 0
  const streakLevel = Math.min(Math.floor(streakDays / 7), 5) // Max level 5

  return (
    <div className="bg-gradient-to-r from-orange-400 to-red-500 rounded-lg p-6 text-white">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm opacity-90 mb-1">Current Streak</p>
          <h3 className="text-4xl font-bold">{streakDays}</h3>
          <p className="text-sm opacity-75">days in a row</p>
        </div>
        <div className="text-6xl">🔥</div>
      </div>

      {/* Streak Level Indicator */}
      <div className="mt-4">
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((level) => (
            <div
              key={level}
              className={`flex-1 h-3 rounded-full transition ${
                level <= streakLevel ? 'bg-yellow-300' : 'bg-white bg-opacity-30'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Streak Messages */}
      <div className="mt-4 text-sm">
        {streakDays === 0 && <p>Start learning today to begin your streak!</p>}
        {streakDays === 1 && <p>🎯 You've started a streak! Keep it up!</p>}
        {streakDays > 1 && streakDays < 7 && <p>📈 {7 - streakDays} more days to a week streak!</p>}
        {streakDays >= 7 && streakDays < 30 && <p>⭐ Amazing! You're on a {streakDays}-day streak!</p>}
        {streakDays >= 30 && <p>🏆 Incredible dedication! {streakDays}-day streak!</p>}
      </div>
    </div>
  )
}
