const mongoose = require('mongoose')

const dailyChallengeSchema = new mongoose.Schema(
  {
    date: { type: String, required: true, unique: true }, // YYYY-MM-DD
    title: {
      en: { type: String, required: true },
      hi: { type: String, default: '' },
      mr: { type: String, default: '' },
    },
    description: {
      en: { type: String, required: true },
      hi: { type: String, default: '' },
      mr: { type: String, default: '' },
    },
    type: {
      type: String,
      enum: ['quick-math', 'science-fact', 'coding-snippet', 'logic-puzzle'],
      required: true,
    },
    difficulty: { type: Number, min: 1, max: 3, default: 1 },
    content: {
      en: { type: String, required: true },
      hi: { type: String, default: '' },
      mr: { type: String, default: '' },
    },
    question: {
      en: { type: String, required: true },
      hi: { type: String, default: '' },
      mr: { type: String, default: '' },
    },
    options: [
      {
        label: { type: String },
        isCorrect: { type: Boolean, default: false },
      },
    ],
    correctAnswer: { type: String }, // Option label
    explanation: {
      en: { type: String, default: '' },
      hi: { type: String, default: '' },
      mr: { type: String, default: '' },
    },
    xpReward: { type: Number, default: 25 },
    coinReward: { type: Number, default: 5 },
    streakMultiplier: { type: Number, default: 1.5 }, // Bonus for streak
    completions: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        completedAt: { type: Date, default: Date.now },
        score: { type: Number }, // Percentage
      },
    ],
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
)

const DailyChallenge = mongoose.model('DailyChallenge', dailyChallengeSchema)

module.exports = { DailyChallenge }
