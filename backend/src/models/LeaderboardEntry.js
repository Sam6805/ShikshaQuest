const mongoose = require('mongoose')

const leaderboardEntrySchema = new mongoose.Schema(
  {
    scope: { type: String, enum: ['global', 'school', 'class'], default: 'global' },
    scopeId: { type: String, default: 'global' },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    xp: { type: Number, default: 0 },
    coins: { type: Number, default: 0 },
    weekKey: { type: String, default: null }, // e.g. 2026-W18
  },
  { timestamps: true },
)

leaderboardEntrySchema.index({ scope: 1, scopeId: 1, weekKey: 1, xp: -1 })
leaderboardEntrySchema.index({ userId: 1, weekKey: 1 })

const LeaderboardEntry = mongoose.model('LeaderboardEntry', leaderboardEntrySchema)

module.exports = { LeaderboardEntry }

