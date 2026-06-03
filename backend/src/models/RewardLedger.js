const mongoose = require('mongoose')

const rewardLedgerSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['lesson', 'quiz', 'badge', 'daily', 'weekly'], required: true },
    refId: { type: String, default: null },
    xpDelta: { type: Number, default: 0 },
    coinDelta: { type: Number, default: 0 },
    note: { type: String, default: '' },
  },
  { timestamps: true },
)

rewardLedgerSchema.index({ userId: 1, createdAt: -1 })

const RewardLedger = mongoose.model('RewardLedger', rewardLedgerSchema)

module.exports = { RewardLedger }

