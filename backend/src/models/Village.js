const mongoose = require('mongoose')

const villageSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    name: { type: String, default: 'My Village' },
    level: { type: Number, default: 1 }, // Village level
    description: { type: String, default: 'A small village with a field and hut' },
    buildings: [
      {
        id: {
          type: String,
          enum: ['hut', 'field', 'school', 'library', 'hospital', 'labScience', 'center'],
          required: true,
        },
        name: {
          en: { type: String, required: true },
          hi: { type: String, default: '' },
          mr: { type: String, default: '' },
        },
        unlockedAt: { type: Date, default: null },
        isUnlocked: { type: Boolean, default: false },
        unlocksAt: {
          type: { type: String, enum: ['lesson', 'xp'], default: 'lesson' },
          value: { type: Number }, // Number of lessons completed or XP threshold
        },
      },
    ],
    populationCount: { type: Number, default: 10 },
    happiness: { type: Number, default: 50, min: 0, max: 100 },
    resources: {
      wood: { type: Number, default: 100 },
      stone: { type: Number, default: 50 },
      gold: { type: Number, default: 0 },
    },
    milestones: [
      {
        id: { type: String },
        achieved: { type: Boolean, default: false },
        achievedAt: { type: Date, default: null },
      },
    ],
  },
  { timestamps: true },
)

const Village = mongoose.model('Village', villageSchema)

module.exports = { Village }
