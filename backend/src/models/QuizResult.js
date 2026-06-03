const mongoose = require('mongoose')

const quizResultSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true, index: true },
    lessonId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', default: null },
    answers: [{ type: Number }],
    score: { type: Number, required: true },
    total: { type: Number, required: true },
    timeSpentSec: { type: Number, default: 0 },
    offlineAttemptId: { type: String, default: null }, // helps idempotency when syncing
    syncedFromOffline: { type: Boolean, default: false },
  },
  { timestamps: true },
)

quizResultSchema.index({ userId: 1, quizId: 1, createdAt: -1 })

const QuizResult = mongoose.model('QuizResult', quizResultSchema)

module.exports = { QuizResult }

