const mongoose = require('mongoose')

const lessonSchema = new mongoose.Schema(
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
    body: {
      en: { type: String, required: true },
      hi: { type: String, default: '' },
      mr: { type: String, default: '' },
    },
    estMinutes: { type: Number, default: 8 },
    quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', default: null },
    tags: [{ type: String }],
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
)

const Lesson = mongoose.model('Lesson', lessonSchema)

module.exports = { Lesson }

