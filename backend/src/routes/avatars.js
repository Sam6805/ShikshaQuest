const express = require('express')
const { AvatarTemplate } = require('../models/AvatarTemplate')
const { User } = require('../models/User')
const { authenticate } = require('../middleware/auth')

const router = express.Router()

// GET all avatar templates
router.get('/', authenticate, async (req, res, next) => {
  try {
    const avatars = await AvatarTemplate.find({ active: true })
    res.json(avatars)
  } catch (error) {
    next(error)
  }
})

// GET avatar by ID
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const avatar = await AvatarTemplate.findOne({ id: req.params.id, active: true })
    if (!avatar) {
      return res.status(404).json({ error: 'Avatar not found' })
    }
    res.json(avatar)
  } catch (error) {
    next(error)
  }
})

// POST select avatar
router.post('/select/:avatarId', authenticate, async (req, res, next) => {
  try {
    const avatar = await AvatarTemplate.findOne({ id: req.params.avatarId, active: true })
    if (!avatar) {
      return res.status(404).json({ error: 'Avatar template not found' })
    }

    const user = await User.findById(req.user.id)
    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    // Check if user level meets requirement
    const userLevel = user.calculateLevel()
    if (userLevel < avatar.availableFrom) {
      return res.status(400).json({
        error: 'Level requirement not met',
        required: avatar.availableFrom,
        current: userLevel,
      })
    }

    user.profile.avatarTemplateId = avatar.id
    await user.save()

    res.json({
      success: true,
      message: `Avatar changed to ${avatar.name.en}!`,
      avatar: avatar,
      user: user.toSafeJSON(),
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
