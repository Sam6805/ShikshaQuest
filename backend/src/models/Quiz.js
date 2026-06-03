const mongoose = require('mongoose')

const quizQuestionSchema = new mongoose.Schema(
  {
    prompt: {
      en: { type: String, required: true },
      hi: { type: String, default: '' },
      mr: { type: String, default: '' },
    },
    choices: {
      en: [{ type: String, required: true }],
      hi: [{ type: String, default: '' }],
      mr: [{ type: String, default: '' }],
    },
    answerIndex: { type: Number, required: true, min: 0 },
    explanation: {
      en: { type: String, default: '' },
      hi: { type: String, default: '' },
      mr: { type: String, default: '' },
    },
    skillTag: { type: String, default: '' },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy' },
  },
  { _id: false },
)

const quizSchema = new mongoose.Schema(
  {
    subject: { type: String, enum: ['math', 'science', 'coding', 'logic'], required: true },
    gradeMin: { type: Number, min: 6, max: 12, required: true },
    gradeMax: { type: Number, min: 6, max: 12, required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
    slug: { type: String, required: true, unique: true, trim: true },
    title: {
      en: { type: String, required: true },
      hi: { type: String, default: '' },
      mr: { type: String, default: '' },
    },
    questions: { type: [quizQuestionSchema], default: [] },
    xpReward: { type: Number, default: 30 },
    coinReward: { type: Number, default: 10 },
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
)

const Quiz = mongoose.model('Quiz', quizSchema)

module.exports = { Quiz }

