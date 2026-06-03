const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const ROLES = ['student', 'teacher', 'admin']

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 120 },
    role: { type: String, enum: ROLES, required: true, default: 'student' },
    passwordHash: { type: String, required: true },
    profile: {
      grade: { type: Number, min: 6, max: 12 },
      language: { type: String, enum: ['en', 'hi', 'mr'], default: 'en' },
      avatarTemplateId: { type: String, default: 'farmer' }, // Reference to AvatarTemplate
    },
    gamification: {
      xp: { type: Number, default: 0 },
      coins: { type: Number, default: 0 },
      level: { type: Number, default: 1 },
      streakDays: { type: Number, default: 0 },
      lastActiveDate: { type: String, default: null }, // YYYY-MM-DD
      lastStreakCheckDate: { type: String, default: null }, // Track streak properly
      badges: [{ type: String }],
      completedMissions: [
        {
          missionSlug: { type: String },
          completedAt: { type: Date },
          score: { type: Number }, // Percentage
        },
      ],
      completedDailyChallenges: [
        {
          challengeDate: { type: String }, // YYYY-MM-DD
          completedAt: { type: Date },
          score: { type: Number },
        },
      ],
      lessonsCompleted: { type: Number, default: 0 },
    },
    villageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Village' },
  },
  { timestamps: true },
)

userSchema.methods.verifyPassword = async function verifyPassword(password) {
  return bcrypt.compare(password, this.passwordHash)
}

userSchema.statics.hashPassword = async function hashPassword(password) {
  const salt = await bcrypt.genSalt(10)
  return bcrypt.hash(password, salt)
}

userSchema.methods.calculateLevel = function calculateLevel() {
  // Level = 1 + floor(XP / 100)
  return Math.floor(this.gamification.xp / 100) + 1
}

userSchema.methods.toSafeJSON = function toSafeJSON() {
  const level = this.calculateLevel()
  return {
    id: String(this._id),
    name: this.name,
    email: this.email,
    role: this.role,
    profile: this.profile,
    gamification: {
      ...this.gamification,
      level: level,
    },
    villageId: this.villageId ? String(this.villageId) : null,
  }
}

const User = mongoose.model('User', userSchema)

module.exports = { User, ROLES }

