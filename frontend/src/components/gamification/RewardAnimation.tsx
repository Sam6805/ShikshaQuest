import React, { useEffect } from 'react'
import { motion } from 'framer-motion'

interface RewardAnimationProps {
  type: 'xp' | 'coin' | 'badge'
  amount?: number | string
  position?: { x: number; y: number }
  onComplete?: () => void
}

export const RewardAnimation: React.FC<RewardAnimationProps> = ({
  type,
  amount = 0,
  position = { x: 0, y: 0 },
  onComplete,
}) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete?.()
    }, 2000)

    return () => clearTimeout(timer)
  }, [onComplete])

  const emoji = type === 'xp' ? '⭐' : type === 'coin' ? '🪙' : '🏆'
  const color = type === 'xp' ? 'text-purple-600' : type === 'coin' ? 'text-yellow-500' : 'text-red-500'
  const bgColor = type === 'xp' ? 'bg-purple-100' : type === 'coin' ? 'bg-yellow-100' : 'bg-red-100'

  return (
    <motion.div
      initial={{ opacity: 1, y: 0, scale: 1 }}
      animate={{ opacity: 0, y: -100, scale: 1.2 }}
      transition={{ duration: 2, ease: 'easeOut' }}
      className={`fixed pointer-events-none flex flex-col items-center ${color}`}
      style={{ left: position.x, top: position.y }}
    >
      <div className={`text-4xl ${emoji === '⭐' ? 'animate-spin' : ''}`}>{emoji}</div>
      <div className={`mt-2 px-3 py-1 rounded-full font-bold text-sm ${bgColor} ${color}`}>
        +{amount} {type === 'badge' ? 'Badge!' : type === 'xp' ? 'XP' : 'Coins'}
      </div>
    </motion.div>
  )
}

interface RewardNotificationProps {
  newBadges?: Array<{ slug: string; title: any; icon: string }>
  xpGained?: number
  coinsGained?: number
}

export const RewardNotification: React.FC<RewardNotificationProps> = ({
  newBadges = [],
  xpGained = 0,
  coinsGained = 0,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed bottom-8 right-8 bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-lg p-6 shadow-2xl max-w-sm"
    >
      <h3 className="font-bold text-lg mb-3">🎉 Rewards Earned!</h3>

      <div className="space-y-2 mb-4">
        {xpGained > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-2xl">⭐</span>
            <span className="font-semibold">+{xpGained} XP</span>
          </div>
        )}

        {coinsGained > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-2xl">🪙</span>
            <span className="font-semibold">+{coinsGained} Coins</span>
          </div>
        )}

        {newBadges.length > 0 && (
          <div className="mt-3 border-t border-white pt-3">
            <p className="font-semibold mb-2">🏆 New Badges:</p>
            <div className="flex gap-2 flex-wrap">
              {newBadges.slice(0, 3).map((badge) => (
                <div key={badge.slug} className="bg-white bg-opacity-20 rounded p-2 text-center">
                  <div className="text-2xl">{badge.icon || '🏆'}</div>
                  <p className="text-xs font-semibold">
                    {typeof badge.title === 'string' ? badge.title : badge.title.en || 'Badge'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}
