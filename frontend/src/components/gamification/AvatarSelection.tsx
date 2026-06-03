import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { avatarsService } from '../../services/gamificationApi'

interface AvatarTemplate {
  id: string
  name: { en: string; hi: string; mr: string }
  description: { en: string; hi: string; mr: string }
  type: string
  icon: string
  specialty: { en: string; hi: string; mr: string }
  story: { en: string; hi: string; mr: string }
  color: string
}

export default function AvatarSelection() {
  const [avatars, setAvatars] = useState<AvatarTemplate[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    loadAvatars()
  }, [])

  const loadAvatars = async () => {
    try {
      const response = await avatarsService.getAll()
      setAvatars(response.data)
      if (response.data.length > 0) {
        setSelectedId(response.data[0].id)
      }
    } catch (err) {
      setError('Failed to load avatars')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSelectAvatar = async () => {
    if (!selectedId) return

    try {
      await avatarsService.select(selectedId)
      navigate('/dashboard')
    } catch (err) {
      setError('Failed to select avatar')
      console.error(err)
    }
  }

  if (loading) return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  if (error) return <div className="text-red-600 p-4">{error}</div>

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Choose Your Adventure Avatar!</h1>
          <p className="text-lg text-gray-600">Select a character to begin your STEM learning journey</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {avatars.map((avatar) => (
            <button
              key={avatar.id}
              onClick={() => setSelectedId(avatar.id)}
              className={`p-6 rounded-2xl transition-all transform hover:scale-105 ${
                selectedId === avatar.id
                  ? 'bg-white shadow-2xl ring-4 ring-indigo-500 scale-105'
                  : 'bg-white shadow-lg hover:shadow-xl'
              }`}
            >
              <div className="text-5xl mb-3 text-center">{avatar.icon}</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">{avatar.name.en}</h3>
              <p className="text-sm text-gray-600 mb-3">{avatar.description.en}</p>
              <p className="text-xs text-indigo-600 font-semibold">{avatar.specialty.en}</p>
            </button>
          ))}
        </div>

        {selectedId && (
          <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl p-8 mb-8">
            {avatars.find((a) => a.id === selectedId) && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">
                  {avatars.find((a) => a.id === selectedId)?.name.en} Story
                </h2>
                <p className="text-gray-700 leading-relaxed mb-6">
                  {avatars.find((a) => a.id === selectedId)?.story.en}
                </p>
                <div className="bg-indigo-50 border-l-4 border-indigo-500 p-4 rounded">
                  <p className="text-sm text-gray-700">
                    <strong>Specialty:</strong> {avatars.find((a) => a.id === selectedId)?.specialty.en}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex justify-center">
          <button
            onClick={handleSelectAvatar}
            disabled={!selectedId}
            className="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 disabled:opacity-50 text-white font-bold py-4 px-12 rounded-lg text-lg transition-all"
          >
            Start Adventure as {selectedId ? avatars.find((a) => a.id === selectedId)?.name.en : 'Selected'} 🚀
          </button>
        </div>
      </div>
    </div>
  )
}
