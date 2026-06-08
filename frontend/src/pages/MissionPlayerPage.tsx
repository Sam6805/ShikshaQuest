import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../features/auth/authContext'
import { apiFetch } from '../services/api'
import { RewardNotification } from '../components/gamification/RewardAnimation'
import { AnimatePresence } from 'framer-motion'

interface Mission {
  _id: string
  slug: string
  title: Record<string, string>
  description: Record<string, string>
  story: Record<string, string>
  problemStatement: Record<string, string>
  area: string
  difficulty: number
  xpReward: number
  coinReward: number
  questions: Array<{
    id: string
    type: 'mcq' | 'shortAnswer' | 'numeric'
    text: Record<string, string>
    options?: Array<{
      label: Record<string, string>
      isCorrect: boolean
    }>
    correctAnswer?: string
    correctValue?: number
    explanation: Record<string, string>
  }>
  funFact: Record<string, string>
}

export const MissionPlayerPage: React.FC = () => {
  const { missionSlug } = useParams<{ missionSlug: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [mission, setMission] = useState<Mission | null>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<(number | string)[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [completed, setCompleted] = useState(false)
  const [rewards, setRewards] = useState<any>(null)

  const language = user?.profile?.preferredLanguage || 'en'

  useEffect(() => {
    fetchMission()
  }, [missionSlug])

  const fetchMission = async () => {
    try {
      setLoading(true)
      const response = await apiFetch<Mission>(`/missions/${missionSlug}`, { method: 'GET' })
      setMission(response)
      setAnswers(new Array(response.questions.length).fill(null))
      setError(null)
    } catch (err: any) {
      setError(err.message || 'Failed to load mission')
    } finally {
      setLoading(false)
    }
  }

  const handleAnswerChange = (answer: number | string) => {
    const newAnswers = [...answers]
    newAnswers[currentQuestionIndex] = answer
    setAnswers(newAnswers)
  }

  const handleNextQuestion = () => {
    if (currentQuestionIndex < (mission?.questions.length ?? 0) - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    }
  }

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
    }
  }

  const handleSubmitMission = async () => {
    try {
      setSubmitting(true)
      const score = calculateScore()
      const response = await apiFetch<any>(`/missions/${missionSlug}/complete`, {
        method: 'POST',
        body: JSON.stringify({ answers, score }),
      })

      setRewards(response)
      setCompleted(true)
    } catch (err: any) {
      setError(err.message || 'Failed to submit mission')
    } finally {
      setSubmitting(false)
    }
  }

  const calculateScore = (): number => {
    if (!mission) return 0
    let correct = 0
    mission.questions.forEach((q, idx) => {
      const userAnswer = answers[idx]
      if (q.type === 'mcq') {
        const selectedOption = q.options?.[userAnswer as number]
        if (selectedOption?.isCorrect) correct++
      } else if (q.type === 'shortAnswer') {
        if (String(userAnswer).toLowerCase() === q.correctAnswer?.toLowerCase()) correct++
      } else if (q.type === 'numeric') {
        if (Number(userAnswer) === q.correctValue) correct++
      }
    })
    return Math.round((correct / mission.questions.length) * 100)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (!mission) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Mission Not Found</h1>
          <button
            onClick={() => navigate('/learning-map')}
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Back to Learning Map
          </button>
        </div>
      </div>
    )
  }

  const currentQuestion = mission.questions[currentQuestionIndex]
  const progressPercentage = ((currentQuestionIndex + 1) / mission.questions.length) * 100

  if (completed && rewards) {
    return (
      <>
        <AnimatePresence>
          <RewardNotification
            xpGained={rewards.xpGained}
            coinsGained={rewards.coinsGained}
            newBadges={rewards.newBadges}
          />
        </AnimatePresence>
        <div className="max-w-4xl mx-auto py-8 px-4">
          <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-8 text-white text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h1 className="text-3xl font-bold mb-2">Mission Completed!</h1>
          <p className="text-xl mb-6">
            {mission.title[language] || mission.title.en}
          </p>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-white bg-opacity-20 rounded-lg p-4">
              <p className="text-sm opacity-80">XP Gained</p>
              <p className="text-3xl font-bold">+{rewards.xpGained}</p>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-4">
              <p className="text-sm opacity-80">Coins Earned</p>
              <p className="text-3xl font-bold">+{rewards.coinsGained}</p>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-4">
              <p className="text-sm opacity-80">Score</p>
              <p className="text-3xl font-bold">{calculateScore()}%</p>
            </div>
          </div>

          {rewards.newBadges && rewards.newBadges.length > 0 && (
            <div className="mb-6">
              <h3 className="text-xl font-bold mb-3">New Badges Earned! 🏆</h3>
              <div className="flex justify-center gap-4 flex-wrap">
                {rewards.newBadges.map((badge: any, idx: number) => (
                  <div key={idx} className="bg-white bg-opacity-20 rounded-lg p-3">
                    <div className="text-3xl mb-1">{badge.icon || '⭐'}</div>
                    <p className="font-bold text-sm">{badge.title.en || badge.title}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3">
            <button
              onClick={() => navigate('/learning-map')}
              className="w-full px-6 py-3 bg-white text-purple-600 font-bold rounded-lg hover:bg-gray-100"
            >
              Continue Adventure
            </button>
            <button
              onClick={() => navigate('/village')}
              className="w-full px-6 py-3 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600"
            >
              View Your Village
            </button>
          </div>
          </div>
        </div>
      </>
    )
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {/* Mission Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white mb-6">
        <h1 className="text-3xl font-bold mb-2">{mission.title[language] || mission.title.en}</h1>
        <p className="text-lg mb-4">{mission.story[language] || mission.story.en}</p>
        <p className="text-2xl font-bold">{mission.problemStatement[language] || mission.problemStatement.en}</p>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between mb-2">
          <span className="text-sm font-semibold">
            Question {currentQuestionIndex + 1} of {mission.questions.length}
          </span>
          <span className="text-sm font-semibold">{Math.round(progressPercentage)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div className="bg-blue-500 h-2 rounded-full transition-all duration-300" style={{ width: `${progressPercentage}%` }}></div>
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
        <h2 className="text-2xl font-bold mb-6">{currentQuestion.text[language] || currentQuestion.text.en}</h2>

        {currentQuestion.type === 'mcq' && (
          <div className="space-y-3">
            {currentQuestion.options?.map((option, idx) => (
              <label key={idx} className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-blue-500 transition">
                <input
                  type="radio"
                  name={`question-${currentQuestionIndex}`}
                  value={idx}
                  checked={answers[currentQuestionIndex] === idx}
                  onChange={() => handleAnswerChange(idx)}
                  className="w-4 h-4"
                />
                <span className="ml-3 text-lg">{option.label[language] || option.label.en}</span>
              </label>
            ))}
          </div>
        )}

        {currentQuestion.type === 'shortAnswer' && (
          <input
            type="text"
            value={answers[currentQuestionIndex] || ''}
            onChange={(e) => handleAnswerChange(e.target.value)}
            placeholder="Type your answer here..."
            className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 outline-none"
          />
        )}

        {currentQuestion.type === 'numeric' && (
          <input
            type="number"
            value={answers[currentQuestionIndex] || ''}
            onChange={(e) => handleAnswerChange(Number(e.target.value))}
            placeholder="Enter a number..."
            className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 outline-none"
          />
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between mb-6">
        <button
          onClick={handlePreviousQuestion}
          disabled={currentQuestionIndex === 0}
          className="px-6 py-2 bg-gray-300 text-gray-700 font-bold rounded-lg disabled:opacity-50 hover:bg-gray-400"
        >
          ← Previous
        </button>

        {currentQuestionIndex < mission.questions.length - 1 ? (
          <button
            onClick={handleNextQuestion}
            disabled={answers[currentQuestionIndex] === null}
            className="px-6 py-2 bg-blue-500 text-white font-bold rounded-lg disabled:opacity-50 hover:bg-blue-600"
          >
            Next →
          </button>
        ) : (
          <button
            onClick={handleSubmitMission}
            disabled={submitting || answers.some((a) => a === null)}
            className="px-6 py-2 bg-green-500 text-white font-bold rounded-lg disabled:opacity-50 hover:bg-green-600"
          >
            {submitting ? 'Submitting...' : 'Submit Mission'}
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6">
          <p className="font-bold">Error</p>
          <p>{error}</p>
        </div>
      )}
    </div>
  )
}
