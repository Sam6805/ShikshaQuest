import React, { useEffect, useState } from 'react'
import { villageService } from '../../services/gamificationApi'

interface Building {
  id: string
  name: { en: string; hi: string; mr: string }
  isUnlocked: boolean
  unlockedAt?: Date
  unlocksAt?: { type: string; value: number }
}

interface Village {
  _id: string
  userId: string
  name: string
  description: string
  buildings: Building[]
  populationCount: number
  happiness: number
  resources: {
    wood: number
    stone: number
    gold: number
  }
}

export default function VillageView() {
  const [village, setVillage] = useState<Village | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(null)

  useEffect(() => {
    loadVillage()
  }, [])

  const loadVillage = async () => {
    try {
      const response = await villageService.getMyVillage()
      setVillage(response.data)
    } catch (err) {
      setError('Failed to load village')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleUnlockBuilding = async (buildingId: string) => {
    try {
      const response = await villageService.unlockBuilding(buildingId)
      setVillage(response.data.village)
      setError(null)
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to unlock building')
    }
  }

  if (loading) return <div className="flex items-center justify-center min-h-screen">Loading village...</div>
  if (error && !village) return <div className="text-red-600 p-4">{error}</div>
  if (!village) return <div className="p-4">No village found</div>

  const buildingIcons: Record<string, string> = {
    hut: '🏠',
    field: '🌾',
    school: '🏫',
    library: '📚',
    hospital: '🏥',
    labScience: '🔬',
    center: '🏢',
  }

  const unlockedCount = village.buildings.filter((b) => b.isUnlocked).length
  const totalBuildings = village.buildings.length

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Village Header */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">{village.name}</h1>
          <p className="text-gray-600 mb-4">{village.description}</p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-4">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-sm text-gray-600">Population</p>
              <p className="text-2xl font-bold text-blue-600">{village.populationCount}</p>
            </div>
            <div className="bg-yellow-50 rounded-lg p-4">
              <p className="text-sm text-gray-600">Happiness</p>
              <p className="text-2xl font-bold text-yellow-600">{village.happiness}%</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <p className="text-sm text-gray-600">Buildings</p>
              <p className="text-2xl font-bold text-green-600">
                {unlockedCount}/{totalBuildings}
              </p>
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <p className="text-sm text-gray-600">Resources</p>
              <p className="text-sm text-purple-600">🪵 {village.resources.wood} | 🪨 {village.resources.stone} | ✨ {village.resources.gold}</p>
            </div>
          </div>
        </div>

        {/* Buildings Grid */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Village Buildings</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {village.buildings.map((building) => (
              <button
                key={building.id}
                onClick={() => setSelectedBuilding(building)}
                className={`p-6 rounded-xl transition-all transform ${
                  building.isUnlocked
                    ? 'bg-white shadow-lg hover:shadow-xl cursor-pointer hover:scale-105'
                    : 'bg-gray-100 shadow opacity-50 cursor-not-allowed'
                } ${selectedBuilding?.id === building.id ? 'ring-4 ring-indigo-500' : ''}`}
              >
                <div className="text-4xl mb-2">{buildingIcons[building.id] || '🏗️'}</div>
                <h3 className="font-bold text-gray-800 text-sm">{building.name.en}</h3>
                {!building.isUnlocked && building.unlocksAt && (
                  <p className="text-xs text-gray-500 mt-2">
                    Unlock at {building.unlocksAt.value} {building.unlocksAt.type === 'lesson' ? 'lessons' : 'XP'}
                  </p>
                )}
                {building.isUnlocked && (
                  <p className="text-xs text-green-600 mt-2">✓ Unlocked</p>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Building Details */}
        {selectedBuilding && (
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">{selectedBuilding.name.en}</h2>
                {selectedBuilding.isUnlocked ? (
                  <p className="text-green-600 font-semibold">✓ This building is unlocked and active!</p>
                ) : (
                  <div>
                    <p className="text-gray-600 mb-4">
                      Requirement: {selectedBuilding.unlocksAt?.value} {selectedBuilding.unlocksAt?.type === 'lesson' ? 'lessons' : 'XP'}
                    </p>
                    <button
                      onClick={() => handleUnlockBuilding(selectedBuilding.id)}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-lg"
                    >
                      Unlock Building
                    </button>
                  </div>
                )}
              </div>
              <div className="text-6xl">{buildingIcons[selectedBuilding.id] || '🏗️'}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
