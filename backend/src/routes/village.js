const express = require('express')
const { Village } = require('../models/Village')
const { User } = require('../models/User')
const { authenticate } = require('../middleware/auth')

const router = express.Router()

// GET student's village
router.get('/', authenticate, async (req, res, next) => {
  try {
    let village = await Village.findOne({ userId: req.user.id })

    if (!village) {
      // Create village for new student
      village = new Village({
        userId: req.user.id,
        name: `${req.user.name}'s Village`,
      })
      await village.save()

      // Update user with village reference
      const user = await User.findById(req.user.id)
      user.villageId = village._id
      await user.save()
    }

    res.json(village)
  } catch (error) {
    next(error)
  }
})

// GET village by user ID (teacher view)
router.get('/user/:userId', authenticate, async (req, res, next) => {
  try {
    // Only teachers can view student villages
    const user = await User.findById(req.user.id)
    if (user.role !== 'teacher' && user.role !== 'admin') {
      return res.status(403).json({ error: 'Only teachers can view student villages' })
    }

    const village = await Village.findOne({ userId: req.params.userId })
    if (!village) {
      return res.status(404).json({ error: 'Village not found' })
    }

    res.json(village)
  } catch (error) {
    next(error)
  }
})

// POST unlock building
router.post('/unlock-building', authenticate, async (req, res, next) => {
  try {
    const { buildingId } = req.body

    if (!buildingId) {
      return res.status(400).json({ error: 'Missing buildingId' })
    }

    const village = await Village.findOne({ userId: req.user.id })
    if (!village) {
      return res.status(404).json({ error: 'Village not found' })
    }

    const building = village.buildings.find((b) => b.id === buildingId)
    if (!building) {
      return res.status(404).json({ error: 'Building not found' })
    }

    if (building.isUnlocked) {
      return res.status(400).json({ error: 'Building already unlocked' })
    }

    // Check unlock condition
    const user = await User.findById(req.user.id)
    const lessonsCompleted = user.gamification.lessonsCompleted
    const xp = user.gamification.xp

    let canUnlock = false
    if (building.unlocksAt.type === 'lesson') {
      canUnlock = lessonsCompleted >= building.unlocksAt.value
    } else if (building.unlocksAt.type === 'xp') {
      canUnlock = xp >= building.unlocksAt.value
    }

    if (!canUnlock) {
      return res.status(400).json({
        error: 'Requirement not met',
        required: building.unlocksAt,
        current: { lessons: lessonsCompleted, xp: xp },
      })
    }

    // Unlock building
    building.isUnlocked = true
    building.unlockedAt = new Date()
    village.happiness = Math.min(100, village.happiness + 5)
    village.populationCount += 10

    await village.save()

    res.json({
      success: true,
      message: `${building.name.en} unlocked!`,
      building: building,
      villageHappiness: village.happiness,
    })
  } catch (error) {
    next(error)
  }
})

// POST update village
router.post('/update', authenticate, async (req, res, next) => {
  try {
    const { name, description } = req.body

    const village = await Village.findOne({ userId: req.user.id })
    if (!village) {
      return res.status(404).json({ error: 'Village not found' })
    }

    if (name) village.name = name
    if (description) village.description = description

    await village.save()

    res.json({
      success: true,
      village: village,
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
