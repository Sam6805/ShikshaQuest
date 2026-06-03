import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { missionsService } from '../../services/gamificationApi'

interface LearningArea {
  id: string
  name: string
  icon: string
  description: string
  missions: number
  unlocksAt: number
  color: string
}

interface Mission {
  slug: string
  title: { en: string }
  area: string
  difficulty: number
  xpReward: number
}

export default function LearningMap() {
  const [missions, setMissions] = useState<Mission[]>([])
  const [userLevel, setUserLevel] = useState(1)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const areas: Record<string, LearningArea> = {
    forest: {
      id: 'forest',
      name: 'Science Forest',
      icon: '🌲',
      description: 'Explore the wonders of science and nature',
      missions: 0,
      unlocksAt: 1,
      color: 'from-green-400 to-emerald-600',
    },
    mountain: {
      id: 'mountain',
      name: 'Math Mountain',
      icon: '⛰️',
      description: 'Climb to mathematical mastery',
      missions: 0,
      unlocksAt: 2,
      color: 'from-orange-400 to-red-600',
    },
    castle: {
      id: 'castle',
      name: 'Coding Castle',
      icon: '🏰',
      description: 'Build amazing programs and solutions',
      missions: 0,
      unlocksAt: 3,
      color: 'from-purple-400 to-indigo-600',
    },
    city: {
      id: 'city',
      name: 'Innovation City',
      icon: '🌆',
      description: 'Create groundbreaking innovations',
      missions: 0,
      unlocksAt: 4,
      color: 'from-blue-400 to-cyan-600',
    },
  }

  useEffect(() => {
    loadMissions()
    loadUserLevel()
  }, [])

  const loadMissions = async () => {
    try {
      const response = await missionsService.getAll()
      setMissions(response.data)
      
      // Count missions per area
      response.data.forEach((mission: Mission) => {
        if (areas[mission.area]) {
          areas[mission.area].missions += 1
        }
      })
    } catch (err) {
      console.error('Failed to load missions', err)
    } finally {
      setLoading(false)
    }
  }

  const loadUserLevel = () => {
    // Get from auth context or user state - for now use a default
    // This should be integrated with actual user data
    setUserLevel(1)
  }

  const handleMissionClick = (missionSlug: string) => {
    navigate(`/mission/${missionSlug}`)
  }

  if (loading) return <div className="flex items-center justify-center min-h-screen">Loading map...</div>

  const unlockedAreas = Object.values(areas).filter((area) => userLevel >= area.unlocksAt)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-3">Adventure Learning Map</h1>
          <p className="text-xl text-purple-200">Your STEM learning journey awaits. Choose an area to explore!</p>
          <div className="mt-4 bg-purple-800 bg-opacity-50 rounded-lg p-4 inline-block">
            <p className="text-white font-semibold">Current Level: {userLevel}</p>
          </div>
        </div>

        {/* Learning Areas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {Object.values(areas).map((area) => {
            const isUnlocked = userLevel >= area.unlocksAt
            const areaMissions = missions.filter((m) => m.area === area.id)

            return (
              <button
                key={area.id}
                onClick={() => isUnlocked && navigate(`/missions?area=${area.id}`)}
                disabled={!isUnlocked}
                className={`relative overflow-hidden rounded-2xl transition-all transform ${
                  isUnlocked ? 'hover:scale-105 cursor-pointer' : 'opacity-50 cursor-not-allowed'
                } shadow-2xl`}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${area.color}`}></div>
                <div className="relative z-10 p-8 text-white">
                  <div className="text-6xl mb-4">{area.icon}</div>
                  <h2 className="text-3xl font-bold mb-2">{area.name}</h2>
                  <p className="text-lg opacity-90 mb-4">{area.description}</p>
                  
                  <div className="bg-white bg-opacity-20 rounded-lg p-4 mb-4">
                    <p className="text-sm font-semibold">
                      {areaMissions.length} Missions Available
                    </p>
                    {areaMissions.length > 0 && (
                      <div className="mt-2 text-xs">
                        {areaMissions.map((m) => (
                          <p key={m.slug} className="truncate opacity-80">
                            • {m.title.en} ({m.xpReward} XP)
                          </p>
                        ))}
                      </div>
                    )}
                  </div>

                  {!isUnlocked && (
                    <div className="bg-yellow-500 bg-opacity-30 rounded-lg p-3">
                      <p className="text-sm font-bold">🔒 Unlock at Level {area.unlocksAt}</p>
                    </div>
                  )}
                  {isUnlocked && (
                    <button className="bg-white text-gray-800 font-bold py-2 px-6 rounded-lg hover:bg-gray-100 transition-all">
                      Explore →
                    </button>
                  )}
                </div>
              </button>
            )
          })}
        </div>

        {/* Area Descriptions */}
        <div className="bg-gray-800 bg-opacity-50 rounded-2xl shadow-xl p-8 backdrop-blur-sm">
          <h2 className="text-2xl font-bold text-white mb-6">Learning Path</h2>
          <div className="space-y-4">
            {Object.values(areas)
              .sort((a, b) => a.unlocksAt - b.unlocksAt)
              .map((area, index) => (
                <div
                  key={area.id}
                  className={`flex items-center gap-4 p-4 rounded-lg ${
                    userLevel >= area.unlocksAt ? 'bg-green-900 bg-opacity-30' : 'bg-gray-700 bg-opacity-30'
                  }`}
                >
                  <div className="text-3xl">{area.icon}</div>
                  <div className="flex-grow">
                    <p className="font-bold text-white flex items-center gap-2">
                      {index + 1}. {area.name}
                      {userLevel >= area.unlocksAt && <span className="text-green-400">✓ Unlocked</span>}
                    </p>
                    <p className="text-sm text-gray-300">{area.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400">Level {area.unlocksAt}</p>
                    <p className="text-sm font-semibold text-purple-300">{missions.filter((m) => m.area === area.id).length} Missions</p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  )
}
