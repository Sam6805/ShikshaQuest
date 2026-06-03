const mongoose = require('mongoose')

const stemFunFactSchema = new mongoose.Schema(
  {
    title: {
      en: { type: String, required: true },
      hi: { type: String, default: '' },
      mr: { type: String, default: '' },
    },
    content: {
      en: { type: String, required: true },
      hi: { type: String, default: '' },
      mr: { type: String, default: '' },
    },
    category: {
      type: String,
      enum: ['science', 'math', 'coding', 'innovation'],
      required: true,
    },
    difficulty: { type: Number, min: 1, max: 5, default: 1 },
    imageUrl: { type: String, default: null },
    source: { type: String, default: '' }, // Attribution
    tags: [{ type: String }],
    views: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
)

stemFunFactSchema.index({ category: 1 })

const STEMFunFact = mongoose.model('STEMFunFact', stemFunFactSchema)

module.exports = { STEMFunFact }
