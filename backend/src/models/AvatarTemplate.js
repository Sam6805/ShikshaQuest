const mongoose = require('mongoose')

const avatarTemplateSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    name: {
      en: { type: String, required: true },
      hi: { type: String, default: '' },
      mr: { type: String, default: '' },
    },
    description: {
      en: { type: String, default: '' },
      hi: { type: String, default: '' },
      mr: { type: String, default: '' },
    },
    type: {
      type: String,
      enum: ['farmer', 'scientist', 'engineer', 'astronaut'],
      required: true,
    },
    icon: { type: String, required: true }, // emoji or icon ID
    color: { type: String, default: '#FF6B6B' }, // Hex color
    specialty: {
      en: { type: String, default: '' },
      hi: { type: String, default: '' },
      mr: { type: String, default: '' },
    }, // What this avatar excels at
    story: {
      en: { type: String, default: '' },
      hi: { type: String, default: '' },
      mr: { type: String, default: '' },
    }, // Character story
    bonusArea: {
      type: String,
      enum: ['forest', 'mountain', 'castle', 'city'],
    }, // Gets bonus XP in this learning area
    bonusPercentage: { type: Number, default: 10 }, // 10% bonus XP
    traits: [{ type: String }], // e.g., "Curious", "Creative", "Logical"
    availableFrom: { type: Number, default: 1 }, // Student level to unlock
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
)

const AvatarTemplate = mongoose.model('AvatarTemplate', avatarTemplateSchema)

module.exports = { AvatarTemplate }
