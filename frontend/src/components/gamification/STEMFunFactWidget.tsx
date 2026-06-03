import React, { useEffect, useState } from 'react'
import { funFactsService } from '../../services/gamificationApi'

interface FunFact {
  _id: string
  title: { en: string; hi: string; mr: string }
  content: { en: string; hi: string; mr: string }
  category: 'science' | 'math' | 'coding' | 'innovation'
  difficulty: number
  tags: string[]
  views: number
  likes: number
}

interface STEMFunFactWidgetProps {
  language?: 'en' | 'hi' | 'mr'
  category?: string
  showRandom?: boolean
}

export default function STEMFunFactWidget({
  language = 'en',
  category = undefined,
  showRandom = true,
}: STEMFunFactWidgetProps) {
  const [fact, setFact] = useState<FunFact | null>(null)
  const [loading, setLoading] = useState(true)
  const [liked, setLiked] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadFact()
  }, [category])

  const loadFact = async () => {
    setLoading(true)
    try {
      const response = await funFactsService.getRandom(category)
      setFact(response.data)
      setLiked(false)
    } catch (err) {
      setError('Failed to load fun fact')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleLike = async () => {
    if (!fact) return
    try {
      await funFactsService.like(fact._id)
      setFact({
        ...fact,
        likes: fact.likes + 1,
      })
      setLiked(true)
    } catch (err) {
      console.error('Failed to like fact', err)
    }
  }

  const categoryColors: Record<string, string> = {
    science: 'from-green-500 to-emerald-600',
    math: 'from-blue-500 to-indigo-600',
    coding: 'from-purple-500 to-indigo-600',
    innovation: 'from-orange-500 to-red-600',
  }

  const categoryIcons: Record<string, string> = {
    science: '🔬',
    math: '🧮',
    coding: '💻',
    innovation: '💡',
  }

  const lang = language as keyof typeof (fact?.title || { en: '' })

  if (loading) return <div className="p-4 text-center">Loading fact...</div>
  if (error && !fact) return <div className="p-4 text-red-600 text-center">{error}</div>
  if (!fact) return <div className="p-4 text-center">No fact available</div>

  const color = categoryColors[fact.category] || categoryColors.science

  return (
    <div className={`bg-gradient-to-br ${color} rounded-2xl shadow-lg overflow-hidden text-white`}>
      {/* Header */}
      <div className="p-6 bg-black bg-opacity-20">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-3xl">{categoryIcons[fact.category]}</span>
            <h3 className="text-sm font-semibold uppercase tracking-wider opacity-90">
              {fact.category} Fact
            </h3>
          </div>
          <div className="text-xs opacity-75">Difficulty: {fact.difficulty}/5</div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <h2 className="text-2xl font-bold mb-3">{fact.title[lang]}</h2>
        <p className="text-lg leading-relaxed mb-6 opacity-95">{fact.content[lang]}</p>

        {/* Tags */}
        {fact.tags && fact.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {fact.tags.slice(0, 3).map((tag, index) => (
              <span key={index} className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-xs font-medium">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-white border-opacity-20">
          <div className="flex items-center gap-4 text-sm opacity-80">
            <span>👁️ {fact.views} views</span>
            <span>❤️ {fact.likes} likes</span>
          </div>
          <div className="flex gap-2">
            {showRandom && (
              <button
                onClick={loadFact}
                className="bg-white bg-opacity-20 hover:bg-opacity-30 px-4 py-2 rounded-lg font-semibold transition-all"
              >
                Next Fact 🔄
              </button>
            )}
            <button
              onClick={handleLike}
              className={`${
                liked ? 'bg-red-500' : 'bg-white bg-opacity-20 hover:bg-opacity-30'
              } px-4 py-2 rounded-lg font-semibold transition-all`}
            >
              {liked ? '❤️ Liked' : '🤍 Like'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
