import { useEffect, useState } from 'react'
import { useAuth } from '../../features/auth/authContext'
import { apiFetch, ApiError } from '../../services/api'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import DailyChallengeWidget from '../../components/gamification/DailyChallengeWidget'
import STEMFunFactWidget from '../../components/gamification/STEMFunFactWidget'
import { StreakTracker } from '../../components/gamification/StreakTracker'

type StudentData = {
  id: string
  name: string
  xp: number
  coins: number
  level: number
  badges: string[]
}

type LeaderboardEntry = {
  userId: string
  name: string
  xp: number
  coins: number
  level: number
}

export function StudentDashboard() {
  const { t } = useTranslation()
  const { user, token } = useAuth()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [studentData, setStudentData] = useState<StudentData | null>(null)
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])

  useEffect(() => {
    async function fetchData() {
      if (!token) return
      setLoading(true)
      setError(null)
      try {
        // Fetch current user data
        const meRes = await apiFetch<{ user: any }>('/auth/me', { token })
        setStudentData({
          id: meRes.user.id,
          name: meRes.user.name,
          xp: meRes.user.gamification.xp,
          coins: meRes.user.gamification.coins,
          level: meRes.user.gamification.level,
          badges: meRes.user.gamification.badges,
        })

        // Fetch leaderboard
        const lbRes = await apiFetch<{ entries: LeaderboardEntry[] }>('/leaderboard', { token })
        setLeaderboard(lbRes.entries)
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message)
        }
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [token])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-300 border-t-blue-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-red-700">
        {error}
      </div>
    )
  }

  const studentRank = leaderboard.findIndex(entry => entry.userId === studentData?.id) + 1

  return (
    <div className="space-y-4">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Welcome back!
            </div>
            <div className="mt-1 text-2xl font-extrabold tracking-tight">
              Continue Your Learning Quest! 🚀
            </div>
            <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              You are #{studentRank} on the leaderboard. Keep going!
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700 ring-1 ring-purple-200 dark:bg-purple-950/40 dark:text-purple-200 dark:ring-purple-900">
              💜 {studentData?.xp ?? 0} XP
            </span>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-900">
              🪙 {studentData?.coins ?? 0} Coins
            </span>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link className="btn-primary" to="/lessons">
            Start Learning
          </Link>
          <Link className="btn-ghost" to="/quizzes">
            Take a Quiz
          </Link>
          <Link className="btn-ghost" to="/games">
            Play Games
          </Link>
          <Link className="btn-ghost" to="/village">
            Visit Village 🏘️
          </Link>
          <Link className="btn-ghost" to="/learning-map">
            Explore Adventures 🗺️
          </Link>
          <Link className="btn-ghost" to="/missions">
            Start Missions ⚔️
          </Link>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="card p-5">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">Current Level</div>
          <div className="mt-1 text-3xl font-extrabold">{studentData?.level ?? 1}</div>
          <div className="mt-2 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800">
            <div className="h-2 w-[62%] rounded-full bg-blue-600" />
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">620 / 1000 XP to next level</div>
        </div>
        <div className="card p-5">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">Your Rank</div>
          <div className="mt-1 text-3xl font-extrabold">#{studentRank}</div>
          <div className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {studentRank === 1 ? '🥇 You are leading!' : `${leaderboard[0]?.xp - (studentData?.xp ?? 0)} XP behind first`}
          </div>
        </div>
        <div className="card p-5">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">Achievements</div>
          <div className="mt-3 flex gap-2">
            {studentData?.badges && studentData.badges.length > 0 ? (
              <>
                {studentData.badges.slice(0, 3).map((badge) => (
                  <span key={badge} className="text-2xl" title={badge}>
                    🏆
                  </span>
                ))}
                <Link to="/badges" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
                  View all ({studentData.badges.length})
                </Link>
              </>
            ) : (
              <Link to="/badges" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
                Start learning to earn badges!
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <DailyChallengeWidget language="en" />
        <STEMFunFactWidget language="en" />
      </div>

      <div>
        <StreakTracker />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="card p-6">
          <div className="text-lg font-extrabold">📚 Recommended Lessons</div>
          <div className="mt-3 grid gap-3">
            {[
              { title: 'Mathematics: Fractions Basics', to: '/lessons', badge: 'easy' },
              { title: 'Science: Forces & Motion', to: '/lessons', badge: 'medium' },
            ].map((x, idx) => (
              <Link
                key={idx}
                to={x.to}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200 transition hover:bg-white dark:bg-slate-950 dark:ring-slate-800 dark:hover:bg-slate-900"
              >
                <div className="font-semibold">{x.title}</div>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-800 ring-1 ring-blue-200 dark:bg-slate-900 dark:text-slate-100 dark:ring-slate-700">
                  {x.badge}
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <div className="text-lg font-extrabold">{t('downloadedOffline')}</div>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Download lessons when internet is available to learn anywhere.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link className="btn-ghost" to="/offline">
              Manage offline downloads
            </Link>
            <Link className="btn-primary" to="/lessons">
              Browse lessons
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

