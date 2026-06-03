const jwt = require('jsonwebtoken')
const { env } = require('../config/env')
const { HttpError } = require('../utils/httpError')
const { User } = require('../models/User')

function signToken(payload) {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN })
}

async function requireAuth(req, _res, next) {
  try {
    const header = req.headers.authorization || ''
    const [kind, token] = header.split(' ')
    if (kind !== 'Bearer' || !token) throw new HttpError(401, 'Missing auth token')

    const decoded = jwt.verify(token, env.JWT_SECRET)
    const userId = decoded.sub
    if (!userId) throw new HttpError(401, 'Invalid auth token')

    const user = await User.findById(userId)
    if (!user) throw new HttpError(401, 'User not found')

    req.user = user
    return next()
  } catch (err) {
    return next(new HttpError(401, 'Unauthorized'))
  }
}

function requireRole(allow) {
  return (req, _res, next) => {
    const role = req.user?.role
    if (!role) return next(new HttpError(401, 'Unauthorized'))
    if (!allow.includes(role)) return next(new HttpError(403, 'Forbidden'))
    return next()
  }
}

module.exports = { signToken, requireAuth, requireRole }

