const mongoose = require('mongoose')

const missionSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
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
    story: {
      en: { type: String, required: true }, // Narrative story
      hi: { type: String, default: '' },
      mr: { type: String, default: '' },
    },
    problemStatement: {
      en: { type: String, required: true }, // Village problem to solve
      hi: { type: String, default: '' },
      mr: { type: String, default: '' },
    },
    area: {
      type: String,
      enum: ['forest', 'mountain', 'castle', 'city'],
      required: true,
    }, // Science Forest, Math Mountain, Coding Castle, Innovation City
    difficulty: { type: Number, min: 1, max: 5, default: 1 }, // 1-5
    xpReward: { type: Number, default: 50 },
    coinReward: { type: Number, default: 10 },
    questions: [
      {
        id: { type: String, required: true },
        type: {
          type: String,
          enum: ['mcq', 'shortAnswer', 'numeric'],
          required: true,
        },
        text: {
          en: { type: String, required: true },
          hi: { type: String, default: '' },
          mr: { type: String, default: '' },
        },
        options: [
          // For MCQ only
          {
            label: {
              en: { type: String },
              hi: { type: String, default: '' },
              mr: { type: String, default: '' },
            },
            isCorrect: { type: Boolean, default: false },
          },
        ],
        correctAnswer: { type: String }, // For shortAnswer
        correctValue: { type: Number }, // For numeric
        explanation: {
          en: { type: String, default: '' },
          hi: { type: String, default: '' },
          mr: { type: String, default: '' },
        },
      },
    ],
    solutionSteps: [
      {
        en: { type: String },
        hi: { type: String, default: '' },
        mr: { type: String, default: '' },
      },
    ], // How to solve the village problem
    funFact: {
      en: { type: String, default: '' },
      hi: { type: String, default: '' },
      mr: { type: String, default: '' },
    }, // Educational fun fact
    unlocksAt: { type: Number, default: 0 }, // Student level required to unlock
    requiredMissionsCompleted: [{ type: String }], // Mission slugs that must be completed first
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
)

const Mission = mongoose.model('Mission', missionSchema)

module.exports = { Mission }
