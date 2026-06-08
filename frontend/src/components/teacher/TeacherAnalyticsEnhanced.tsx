import React, { useState, useEffect } from 'react'
import { useAuth } from '../../features/auth/authContext'
import { apiFetch, ApiError } from '../../services/api'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js'
import { Line, Bar } from 'react-chartjs-2'
import { useTranslation } from 'react-i18next'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend)

interface StudentAnalytics {
  id: string
  name: string
  xp: number
  coins: number
  level: number
  streak: number
  badges: number
  missionsCompleted: number
  quizzesPassed: number
  lastActivityDate: string
  joinedAt: string
}

interface EngagementTrend {
  date: string
  activeStudents: number
  questionsAnswered: number
  missionsCompleted: number
}

export const TeacherAnalyticsEnhanced: React.FC = () => {
  const { t } = useTranslation()
  const { token } = useAuth()
  const [loading, setLoading] = useState(true)
  const [students, setStudents] = useState<StudentAnalytics[]>([])
  const [trends, setTrends] = useState<EngagementTrend[]>([])
  const [filter, setFilter] = useState<'engagement' | 'progress' | 'badges'>('engagement')

  useEffect(() => {
    fetchAnalytics()
  }, [token])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      // In production, this would be a real endpoint
      // For now, we'll simulate the data structure
      const mockStudents: StudentAnalytics[] = [
        {
          id: '1',
          name: 'Raj Patel',
          xp: 2500,
          coins: 450,
          level: 3,
          streak: 12,
          badges: 5,
          missionsCompleted: 8,
          quizzesPassed: 15,
          lastActivityDate: new Date().toISOString(),
          joinedAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: '2',
          name: 'Priya Singh',
          xp: 1800,
          coins: 320,
          level: 2,
          streak: 5,
          badges: 3,
          missionsCompleted: 5,
          quizzesPassed: 10,
          lastActivityDate: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          joinedAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
        },
      ]
      setStudents(mockStudents)

      // Mock engagement trends
      const mockTrends: EngagementTrend[] = [
        { date: 'Mon', activeStudents: 24, questionsAnswered: 120, missionsCompleted: 8 },
        { date: 'Tue', activeStudents: 28, questionsAnswered: 145, missionsCompleted: 10 },
        { date: 'Wed', activeStudents: 22, questionsAnswered: 98, missionsCompleted: 6 },
        { date: 'Thu', activeStudents: 31, questionsAnswered: 167, missionsCompleted: 12 },
        { date: 'Fri', activeStudents: 26, questionsAnswered: 134, missionsCompleted: 9 },
        { date: 'Sat', activeStudents: 19, questionsAnswered: 87, missionsCompleted: 5 },
        { date: 'Sun', activeStudents: 21, questionsAnswered: 102, missionsCompleted: 7 },
      ]
      setTrends(mockTrends)
    } catch (err) {
      console.error('Failed to fetch analytics:', err)
    } finally {
      setLoading(false)
    }
  }

  const engagementData = {
    labels: trends.map((t) => t.date),
    datasets: [
      {
        label: 'Active Students',
        data: trends.map((t) => t.activeStudents),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
      },
      {
        label: 'Questions Answered',
        data: trends.map((t) => t.questionsAnswered / 10),
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        tension: 0.4,
      },
    ],
  }

  const progressData = {
    labels: students.map((s) => s.name.split(' ')[0]),
    datasets: [
      {
        label: 'Level',
        data: students.map((s) => s.level),
        backgroundColor: '#3b82f6',
      },
      {
        label: 'Badges',
        data: students.map((s) => s.badges),
        backgroundColor: '#f59e0b',
      },
      {
        label: 'Missions',
        data: students.map((s) => s.missionsCompleted),
        backgroundColor: '#10b981',
      },
    ],
  }

  if (loading) {
    return <div>Loading...</div>
  }

  const topEngagedStudents = [...students].sort((a, b) => b.xp - a.xp).slice(0, 5)
  const topStreakStudents = [...students].sort((a, b) => b.streak - a.streak).slice(0, 5)
  const topBadgeStudents = [...students].sort((a, b) => b.badges - a.badges).slice(0, 5)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">📊 Advanced Analytics</h1>
        <p className="text-gray-600 mt-2">Comprehensive view of student engagement and progress</p>
      </div>

      {/* Filter Buttons */}
      <div className="flex gap-4 mb-6">
        {(['engagement', 'progress', 'badges'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-6 py-2 rounded-lg font-semibold transition ${
              filter === f ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
            }`}
          >
            {f === 'engagement' && '📈 Engagement'}
            {f === 'progress' && '📚 Progress'}
            {f === 'badges' && '🏆 Badges'}
          </button>
        ))}
      </div>

      {/* Engagement Metrics */}
      {filter === 'engagement' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-bold mb-4">Weekly Engagement Trend</h2>
            <Line
              data={engagementData}
              options={{
                responsive: true,
                plugins: {
                  legend: {
                    position: 'top' as const,
                  },
                  title: {
                    display: true,
                    text: 'Student Activity Over Time',
                  },
                },
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-6 text-white">
              <p className="text-sm opacity-80 mb-2">Average Student XP</p>
              <p className="text-3xl font-bold">{Math.round(students.reduce((a, s) => a + s.xp, 0) / students.length)}</p>
            </div>
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg p-6 text-white">
              <p className="text-sm opacity-80 mb-2">Average Streak</p>
              <p className="text-3xl font-bold">
                {(students.reduce((a, s) => a + s.streak, 0) / students.length).toFixed(1)} days
              </p>
            </div>
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-6 text-white">
              <p className="text-sm opacity-80 mb-2">Total Missions Completed</p>
              <p className="text-3xl font-bold">{students.reduce((a, s) => a + s.missionsCompleted, 0)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Progress Metrics */}
      {filter === 'progress' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-bold mb-4">Student Progress Comparison</h2>
            <Bar
              data={progressData}
              options={{
                responsive: true,
                plugins: {
                  legend: {
                    position: 'top' as const,
                  },
                  title: {
                    display: true,
                    text: 'Level, Badges, and Missions by Student',
                  },
                },
              }}
            />
          </div>
        </div>
      )}

      {/* Badge Metrics */}
      {filter === 'badges' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="font-bold text-lg mb-4">🔥 Top Streaks</h3>
              <div className="space-y-3">
                {topStreakStudents.map((student, idx) => (
                  <div key={student.id} className="flex items-center justify-between pb-3 border-b">
                    <div>
                      <p className="font-semibold">{idx + 1}. {student.name}</p>
                      <p className="text-sm text-gray-600">{student.streak} day streak</p>
                    </div>
                    <span className="text-2xl">🔥</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="font-bold text-lg mb-4">👑 Top XP Earners</h3>
              <div className="space-y-3">
                {topEngagedStudents.map((student, idx) => (
                  <div key={student.id} className="flex items-center justify-between pb-3 border-b">
                    <div>
                      <p className="font-semibold">{idx + 1}. {student.name}</p>
                      <p className="text-sm text-gray-600">{student.xp} XP</p>
                    </div>
                    <span className="text-2xl">⭐</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="font-bold text-lg mb-4">🏆 Top Badge Collectors</h3>
              <div className="space-y-3">
                {topBadgeStudents.map((student, idx) => (
                  <div key={student.id} className="flex items-center justify-between pb-3 border-b">
                    <div>
                      <p className="font-semibold">{idx + 1}. {student.name}</p>
                      <p className="text-sm text-gray-600">{student.badges} badges earned</p>
                    </div>
                    <span className="text-2xl">🏆</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* All Students Table */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold mb-4">All Students Overview</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4">Name</th>
                <th className="text-left py-3 px-4">Level</th>
                <th className="text-left py-3 px-4">XP</th>
                <th className="text-left py-3 px-4">Streak</th>
                <th className="text-left py-3 px-4">Badges</th>
                <th className="text-left py-3 px-4">Missions</th>
                <th className="text-left py-3 px-4">Last Active</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4 font-semibold">{student.name}</td>
                  <td className="py-3 px-4">{student.level}</td>
                  <td className="py-3 px-4">{student.xp}</td>
                  <td className="py-3 px-4">
                    <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded">🔥 {student.streak}d</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded">🏆 {student.badges}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded">⚔️ {student.missionsCompleted}</span>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">
                    {new Date(student.lastActivityDate).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
