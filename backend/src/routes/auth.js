const express = require('express')
const { z } = require('zod')
const { validate } = require('../middleware/validate')
const { HttpError } = require('../utils/httpError')
const { User, ROLES } = require('../models/User')
const { signToken, requireAuth } = require('../middleware/auth')

const router = express.Router()

const registerSchema = {
  body: z.object({
    name: z.string().min(2).max(80),
    email: z.string().email().max(120),
    password: z.string().min(8).max(200),
    role: z.enum(ROLES).optional(), // by default student (frontend sends student)
  }),
}

router.post('/auth/register', validate(registerSchema), async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body
    const exists = await User.findOne({ email: email.toLowerCase() })
    if (exists) throw new HttpError(409, 'Email already registered')

    const passwordHash = await User.hashPassword(password)
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      role: role ?? 'student',
      passwordHash,
    })

    res.status(201).json({ ok: true, user: user.toSafeJSON() })
  } catch (err) {
    next(err)
  }
})

const loginSchema = {
  body: z.object({
    email: z.string().email().max(120),
    password: z.string().min(1).max(200),
  }),
}

router.post('/auth/login', validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) throw new HttpError(401, 'Invalid credentials')

    const ok = await user.verifyPassword(password)
    if (!ok) throw new HttpError(401, 'Invalid credentials')

    const token = signToken({ sub: String(user._id), role: user.role })
    res.json({ token, user: { id: String(user._id), name: user.name, role: user.role } })
  } catch (err) {
    next(err)
  }
})

router.get('/auth/me', requireAuth, async (req, res) => {
  res.json({ user: req.user.toSafeJSON() })
})

module.exports = { router }

