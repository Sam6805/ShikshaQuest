import { useEffect, useState } from 'react'
import { useAuth } from '../features/auth/authContext'
import { apiFetch, ApiError } from '../services/api'
import { motion } from 'framer-motion'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar, Line } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend)

type LeaderboardEntry = {
  userId: string
  name: string
  xp: number
  coins: number
  level: number
}

type LeaderboardResponse = {
  scope: string
  entries: LeaderboardEntry[]
}

export function AnalyticsPage() {
  const { token, user } = useAuth()
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchLeaderboard() {
      if (!token) return
      setLoading(true)
      setError(null)
      try {
        const res = await apiFetch<LeaderboardResponse>('/leaderboard', { token })
        setLeaderboard(res.entries)
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message)
        }
      } finally {
        setLoading(false)
      }
    }

    fetchLeaderboard()
  }, [token])

  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const lineData = {
    labels,
    datasets: [
      {
        label: 'Avg Score %',
        data: [62, 64, 70, 68, 72, 74, 71],
        borderColor: '#0891B2',
        backgroundColor: 'rgba(8,145,178,0.2)',
        tension: 0.35,
      },
    ],
  }
  const barData = {
    labels: ['Math', 'Science', 'Coding', 'Logic'],
    datasets: [
      {
        label: 'Completion %',
        data: [55, 48, 35, 43],
        backgroundColor: ['#06B6D4', '#A855F7', '#F59E0B', '#10B981'],
      },
    ],
  }

  const userRank = leaderboard.findIndex(entry => entry.userId === user?.id) + 1

  return (
    <div className="space-y-4">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-6"
      >
        <div className="text-2xl font-extrabold tracking-tight">Analytics & Leaderboard</div>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          View your progress, performance trends, and rankings.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-6"
        >
          <div className="text-sm font-extrabold">Weekly Average Scores</div>
          <div className="mt-4">
            <Line data={lineData} options={{ responsive: true, maintainAspectRatio: true }} />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-6"
        >
          <div className="text-sm font-extrabold">Completion by Subject</div>
          <div className="mt-4">
            <Bar data={barData} options={{ responsive: true, maintainAspectRatio: true }} />
          </div>
        </motion.div>
      </div>

      {/* Leaderboard */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-6"
      >
        <h2 className="text-2xl font-bold mb-4">🏆 Global Leaderboard</h2>
        
        {/* Your Rank Card */}
        {user && userRank > 0 && (
          <div className="mb-6 rounded-lg bg-gradient-to-r from-blue-50 to-blue-100 p-4 dark:from-blue-900/20 dark:to-blue-800/20">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-slate-600 dark:text-slate-300">Your Rank</div>
                <div className="mt-1 text-3xl font-bold">#{userRank}</div>
              </div>
              <div className="text-right">
                <div className="text-sm text-slate-600 dark:text-slate-300">Your XP</div>
                <div className="mt-1 text-2xl font-bold text-blue-600">
                  {leaderboard.find(e => e.userId === user.id)?.xp ?? 0}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Leaderboard Table */}
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-300 border-t-blue-600"></div>
          </div>
        ) : error ? (
          <div className="rounded-lg bg-red-50 p-4 text-red-700">{error}</div>
        ) : leaderboard && leaderboard.length > 0 ? (
          <div className="space-y-2">
            {leaderboard.map((entry, idx) => {
              const isCurrentUser = entry.userId === user?.id
              return (
                <motion.div
                  key={entry.userId}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`flex items-center justify-between rounded-lg p-3 transition ${
                    isCurrentUser
                      ? 'bg-blue-100 ring-2 ring-blue-400 dark:bg-blue-900/30 dark:ring-blue-600'
                      : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-sm font-bold text-white">
                      {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                    </div>
                    <div>
                      <div className="font-semibold">{entry.name}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Level {entry.level}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-blue-600">{entry.xp} XP</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {entry.coins} coins
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-slate-500">No leaderboard data available</div>
        )}
      </motion.div>
    </div>
  )
}


