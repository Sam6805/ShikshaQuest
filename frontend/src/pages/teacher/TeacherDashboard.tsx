import { useEffect, useState } from 'react'
import { useAuth } from '../../features/auth/authContext'
import { apiFetch, ApiError } from '../../services/api'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { TeacherAnalyticsEnhanced } from '../../components/teacher/TeacherAnalyticsEnhanced'

type TeacherStats = {
  totalStudents: number
  quizStats: {
    totalAttempts: number
    avgScore: number
  }
  progressBySubject: Array<{
    _id: string
    subject: string
    avgCompletion: number
    completedCount: number
  }>
  topStudents: Array<{
    name: string
    xp: number
    level: number
  }>
}

type StudentInfo = {
  id: string
  name: string
  email: string
  grade: number
  xp: number
  coins: number
  level: number
  joinedAt: string
}

type StudentProgress = {
  student: {
    id: string
    name: string
    xp: number
    coins: number
    level: number
    badges: string[]
  }
  quizResults: Array<{
    score: number
    total: number
    percentage: number
    attemptedAt: string
  }>
  progress: Array<{
    subject: string
    completion: number
    status: string
    completedAt: string | null
  }>
}

export function TeacherDashboard() {
  const { t } = useTranslation()
  const { token } = useAuth()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState<TeacherStats | null>(null)
  const [students, setStudents] = useState<StudentInfo[]>([])
  const [selectedStudent, setSelectedStudent] = useState<StudentProgress | null>(null)
  const [showStudentDetail, setShowStudentDetail] = useState(false)

  useEffect(() => {
    async function fetchData() {
      if (!token) return
      setLoading(true)
      setError(null)
      try {
        // Fetch dashboard stats
        const statsRes = await apiFetch<TeacherStats>('/teacher/dashboard-stats', { token })
        setStats(statsRes)

        // Fetch students list
        const studentsRes = await apiFetch<{ students: StudentInfo[] }>('/teacher/students', { token })
        setStudents(studentsRes.students)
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

  async function viewStudentProgress(studentId: string) {
    if (!token) return
    try {
      const progressRes = await apiFetch<StudentProgress>(`/teacher/student/${studentId}/progress`, {
        token,
      })
      setSelectedStudent(progressRes)
      setShowStudentDetail(true)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      }
    }
  }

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

  return (
    <div className="space-y-6 py-6">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="card gradient-bg-blue p-6 text-white"
      >
        <h1 className="text-3xl font-bold">Teacher Dashboard 👨‍🏫</h1>
        <p className="mt-2 text-blue-100">
          Monitor student progress and learning analytics
        </p>
      </motion.div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card p-6"
        >
          <div className="text-sm text-slate-600 dark:text-slate-400">Total Students</div>
          <div className="mt-3 text-4xl font-bold text-blue-600">{stats?.totalStudents ?? 0}</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card p-6"
        >
          <div className="text-sm text-slate-600 dark:text-slate-400">Quiz Attempts</div>
          <div className="mt-3 text-4xl font-bold text-green-600">{stats?.quizStats.totalAttempts ?? 0}</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card p-6"
        >
          <div className="text-sm text-slate-600 dark:text-slate-400">Average Score</div>
          <div className="mt-3 text-4xl font-bold text-purple-600">{stats?.quizStats.avgScore ?? 0}%</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card p-6"
        >
          <div className="text-sm text-slate-600 dark:text-slate-400">Top Performer</div>
          <div className="mt-3 text-sm font-bold">
            {stats?.topStudents[0]?.name ?? 'N/A'}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {stats?.topStudents[0]?.xp ?? 0} XP
          </div>
        </motion.div>
      </div>

      {/* Top Students */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-6"
      >
        <h2 className="text-xl font-bold">Top Performers</h2>
        <div className="mt-4 space-y-2">
          {stats?.topStudents && stats.topStudents.length > 0 ? (
            stats.topStudents.map((student, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between rounded-lg bg-slate-50 p-3 dark:bg-slate-800"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
                    #{idx + 1}
                  </div>
                  <div>
                    <div className="font-medium">{student.name}</div>
                    <div className="text-xs text-slate-500">Level {student.level}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-blue-600">{student.xp} XP</div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-4 text-slate-500">No data available</div>
          )}
        </div>
      </motion.div>

      {/* Progress by Subject */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-6"
      >
        <h2 className="text-xl font-bold">Progress by Subject</h2>
        <div className="mt-4 space-y-4">
          {stats?.progressBySubject && stats.progressBySubject.length > 0 ? (
            stats.progressBySubject.map((subject, idx) => (
              <div key={idx}>
                <div className="flex items-center justify-between mb-2">
                  <div className="font-medium capitalize">{subject.subject || subject._id}</div>
                  <div className="text-sm text-slate-600">
                    {Math.round(subject.avgCompletion ?? 0)}% avg
                  </div>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700">
                  <div
                    className="h-2 rounded-full bg-blue-600 transition-all"
                    style={{ width: `${subject.avgCompletion ?? 0}%` }}
                  />
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  {subject.completedCount ?? 0} students completed
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-4 text-slate-500">No progress data</div>
          )}
        </div>
      </motion.div>

      {/* Students List */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-6"
      >
        <h2 className="text-xl font-bold mb-4">All Students</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700">
                <th className="px-4 py-2 text-left font-bold">Name</th>
                <th className="px-4 py-2 text-left font-bold">Grade</th>
                <th className="px-4 py-2 text-left font-bold">Level</th>
                <th className="px-4 py-2 text-left font-bold">XP</th>
                <th className="px-4 py-2 text-left font-bold">Coins</th>
                <th className="px-4 py-2 text-left font-bold">Action</th>
              </tr>
            </thead>
            <tbody>
              {students && students.length > 0 ? (
                students.map((student) => (
                  <tr key={student.id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900">
                    <td className="px-4 py-3 font-medium">{student.name}</td>
                    <td className="px-4 py-3">{student.grade || 'N/A'}</td>
                    <td className="px-4 py-3">
                      <span className="inline-block rounded-full bg-blue-50 px-2 py-1 text-xs font-bold text-blue-700">
                        {student.level}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold text-blue-600">{student.xp}</td>
                    <td className="px-4 py-3 font-bold text-yellow-600">{student.coins}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => viewStudentProgress(student.id)}
                        className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                      >
                        View Progress
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    No students yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Student Detail Modal */}
      {showStudentDetail && selectedStudent && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
          onClick={() => setShowStudentDetail(false)}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="card max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold">{selectedStudent.student.name}</h2>
              <button
                onClick={() => setShowStudentDetail(false)}
                className="text-slate-500 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            {/* Student Stats */}
            <div className="mb-6 grid grid-cols-3 gap-4">
              <div className="rounded-lg bg-blue-50 p-4 dark:bg-blue-950/20">
                <div className="text-sm text-slate-600">XP</div>
                <div className="mt-1 text-2xl font-bold text-blue-600">
                  {selectedStudent.student.xp}
                </div>
              </div>
              <div className="rounded-lg bg-yellow-50 p-4 dark:bg-yellow-950/20">
                <div className="text-sm text-slate-600">Coins</div>
                <div className="mt-1 text-2xl font-bold text-yellow-600">
                  {selectedStudent.student.coins}
                </div>
              </div>
              <div className="rounded-lg bg-purple-50 p-4 dark:bg-purple-950/20">
                <div className="text-sm text-slate-600">Level</div>
                <div className="mt-1 text-2xl font-bold text-purple-600">
                  {selectedStudent.student.level}
                </div>
              </div>
            </div>

            {/* Badges */}
            {selectedStudent.student.badges && selectedStudent.student.badges.length > 0 && (
              <div className="mb-6">
                <h3 className="mb-3 font-bold">Badges Earned</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedStudent.student.badges.map((badge) => (
                    <span
                      key={badge}
                      className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-3 py-1 text-sm font-medium text-yellow-800"
                    >
                      🏆 {badge}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Quiz Results */}
            <div className="mb-6">
              <h3 className="mb-3 font-bold">Recent Quiz Attempts</h3>
              <div className="space-y-2">
                {selectedStudent.quizResults && selectedStudent.quizResults.length > 0 ? (
                  selectedStudent.quizResults.slice(0, 5).map((result, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-lg bg-slate-50 p-3 dark:bg-slate-800"
                    >
                      <div>
                        <div className="font-medium">{result.score}/{result.total}</div>
                        <div className="text-xs text-slate-500">
                          {new Date(result.attemptedAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold">{result.percentage}%</div>
                        <div className="text-xs">
                          {result.percentage >= 80 ? '✅' : result.percentage >= 60 ? '⚠️' : '❌'}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-slate-500">No quiz attempts</div>
                )}
              </div>
            </div>

            {/* Progress Tracking */}
            <div>
              <h3 className="mb-3 font-bold">Subject Progress</h3>
              <div className="space-y-3">
                {selectedStudent.progress && selectedStudent.progress.length > 0 ? (
                  selectedStudent.progress.map((prog, idx) => (
                    <div key={idx}>
                      <div className="mb-1 flex items-center justify-between">
                        <div className="font-medium capitalize">{prog.subject}</div>
                        <div className="text-sm font-bold">{prog.completion}%</div>
                      </div>

                      <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700">
                        <div
                          className="h-2 rounded-full bg-blue-600"
                          style={{ width: `${prog.completion}%` }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-4 text-center text-slate-500">
                    No progress data
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Enhanced Analytics */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-6 mt-12"
      >
        <TeacherAnalyticsEnhanced />
      </motion.div>
    </div>
  )
}