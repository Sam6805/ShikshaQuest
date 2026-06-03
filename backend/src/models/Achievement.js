const mongoose = require('mongoose')

const achievementSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, trim: true },
    title: {
      en: { type: String, required: true },
      hi: { type: String, default: '' },
      mr: { type: String, default: '' },
    },
    description: {
      en: { type: String, default: '' },
      hi: { type: String, default: '' },
      mr: { type: String, default: '' },
    },
    icon: { type: String, default: 'badge-star' },
    rule: {
      type: { type: String, enum: ['streak', 'xp', 'quizScore'], required: true },
      threshold: { type: Number, required: true },
    },
    xpBonus: { type: Number, default: 0 },
    coinBonus: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
)

const Achievement = mongoose.model('Achievement', achievementSchema)

module.exports = { Achievement }

