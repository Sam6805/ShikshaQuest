const mongoose = require('mongoose')

const progressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subject: { type: String, enum: ['math', 'science', 'coding', 'logic'], required: true },
    lessonId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', required: true },
    status: { type: String, enum: ['not_started', 'in_progress', 'completed'], default: 'not_started' },
    percent: { type: Number, min: 0, max: 100, default: 0 },
    lastOpenedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    offlineDirty: { type: Boolean, default: false },
  },
  { timestamps: true },
)

progressSchema.index({ userId: 1, lessonId: 1 }, { unique: true })

const Progress = mongoose.model('Progress', progressSchema)

module.exports = { Progress }

