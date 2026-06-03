import React, { useEffect, useState } from 'react'
import { challengesService } from '../../services/gamificationApi'

interface DailyChallenge {
  _id: string
  date: string
  title: { en: string; hi: string; mr: string }
  description: { en: string; hi: string; mr: string }
  type: string
  difficulty: number
  question: { en: string; hi: string; mr: string }
  options: Array<{ label: string; isCorrect: boolean }>
  correctAnswer: string
  explanation: { en: string; hi: string; mr: string }
  xpReward: number
  coinReward: number
}

interface DailyChallengeWidgetProps {
  language?: 'en' | 'hi' | 'mr'
}

export default function DailyChallengeWidget({ language = 'en' }: DailyChallengeWidgetProps) {
  const [challenge, setChallenge] = useState<DailyChallenge | null>(null)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [showAnswer, setShowAnswer] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<{
    correct: boolean
    xp: number
    coins: number
    streak: number
  } | null>(null)

  useEffect(() => {
    loadChallenge()
  }, [])

  const loadChallenge = async () => {
    try {
      const response = await challengesService.getToday()
      setChallenge(response.data)
      setCompleted(response.data.completedToday || false)
    } catch (err) {
      setError('Failed to load daily challenge')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    if (!challenge || !selectedAnswer) return

    try {
      // Calculate score (100% if correct, 0% if wrong)
      const score = selectedAnswer === challenge.correctAnswer ? 100 : 0

      const response = await challengesService.complete(challenge.date, { score })
      setResult({
        correct: selectedAnswer === challenge.correctAnswer,
        xp: response.data.xpGained,
        coins: response.data.coinsGained,
        streak: response.data.streakDays,
      })
      setShowAnswer(true)
      setCompleted(true)
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to submit answer')
    }
  }

  if (loading) return <div className="p-4 text-center">Loading challenge...</div>
  if (error && !challenge) return <div className="p-4 text-red-600">{error}</div>
  if (!challenge) return <div className="p-4">No challenge available</div>

  const lang = language as keyof typeof challenge.title

  return (
    <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-yellow-500 to-orange-500 p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl">⚡</span>
          <h2 className="text-2xl font-bold">Daily Challenge</h2>
        </div>
        <p className="text-sm opacity-90">{challenge.description[lang]}</p>
      </div>

      {/* Content */}
      <div className="p-6">
        {completed ? (
          <div className="space-y-4">
            {result && (
              <div
                className={`rounded-lg p-4 ${
                  result.correct
                    ? 'bg-green-100 border-2 border-green-500 text-green-800'
                    : 'bg-red-100 border-2 border-red-500 text-red-800'
                }`}
              >
                <p className="font-bold text-lg mb-2">
                  {result.correct ? '🎉 Correct!' : '❌ Incorrect'}
                </p>
                <p className="mb-3">
                  {result.correct
                    ? `Great job! You earned ${result.xp} XP and ${result.coins} coins! 🏆`
                    : `Good try! The correct answer is "${challenge.correctAnswer}"`}
                </p>
                {result.streak > 0 && (
                  <p className="font-semibold">🔥 {result.streak}-day streak! Keep it up!</p>
                )}
              </div>
            )}

            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
              <p className="font-bold text-blue-900 mb-2">Explanation:</p>
              <p className="text-blue-800">{challenge.explanation[lang]}</p>
            </div>

            <button
              onClick={() => window.location.reload()}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg"
            >
              Back to Dashboard
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Question */}
            <div>
              <p className="text-lg font-bold text-gray-800 mb-4">{challenge.question[lang]}</p>

              {/* Difficulty Indicator */}
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">Difficulty: {challenge.difficulty}/5</p>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-orange-500 h-2 rounded-full"
                    style={{ width: `${(challenge.difficulty / 5) * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Options */}
              <div className="space-y-3">
                {challenge.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => !showAnswer && setSelectedAnswer(option.label)}
                    disabled={showAnswer || completed}
                    className={`w-full p-4 rounded-lg border-2 transition-all text-left font-medium ${
                      selectedAnswer === option.label
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-800'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    } ${showAnswer ? 'cursor-default' : 'cursor-pointer'}`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          selectedAnswer === option.label
                            ? 'border-indigo-500 bg-indigo-500 text-white'
                            : 'border-gray-300'
                        }`}
                      >
                        {selectedAnswer === option.label && '✓'}
                      </div>
                      <span>{option.label}</span>
                      {showAnswer && option.isCorrect && <span className="ml-auto">✅ Correct</span>}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Rewards Info */}
            <div className="bg-indigo-50 rounded-lg p-4 flex gap-4">
              <div className="flex-1">
                <p className="text-sm text-gray-600">Reward</p>
                <p className="text-xl font-bold text-indigo-600">{challenge.xpReward} XP</p>
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-600">Bonus</p>
                <p className="text-xl font-bold text-yellow-600">{challenge.coinReward} Coins</p>
              </div>
            </div>

            {/* Submit Button */}
            <button
              onClick={handleSubmit}
              disabled={!selectedAnswer}
              className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-lg transition-all"
            >
              Submit Answer
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
