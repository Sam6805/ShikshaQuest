const express = require('express')
const { STEMFunFact } = require('../models/STEMFunFact')
const { authenticate } = require('../middleware/auth')

const router = express.Router()

// GET random fun fact
router.get('/random', authenticate, async (req, res, next) => {
  try {
    const category = req.query.category || null // science, math, coding, innovation

    let query = { active: true }
    if (category) {
      query.category = category
    }

    const count = await STEMFunFact.countDocuments(query)
    if (count === 0) {
      return res.status(404).json({ error: 'No fun facts found' })
    }

    const randomIndex = Math.floor(Math.random() * count)
    const fact = await STEMFunFact.findOne(query).skip(randomIndex)

    // Increment views
    fact.views += 1
    await fact.save()

    res.json(fact)
  } catch (error) {
    next(error)
  }
})

// GET all fun facts with pagination
router.get('/', authenticate, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1
    const limit = parseInt(req.query.limit) || 10
    const category = req.query.category || null
    const difficulty = parseInt(req.query.difficulty) || null

    let query = { active: true }
    if (category) {
      query.category = category
    }
    if (difficulty) {
      query.difficulty = difficulty
    }

    const facts = await STEMFunFact.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit)

    const total = await STEMFunFact.countDocuments(query)

    res.json({
      data: facts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    next(error)
  }
})

// GET fun fact by ID
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const fact = await STEMFunFact.findById(req.params.id)
    if (!fact) {
      return res.status(404).json({ error: 'Fun fact not found' })
    }

    fact.views += 1
    await fact.save()

    res.json(fact)
  } catch (error) {
    next(error)
  }
})

// POST like fun fact
router.post('/:id/like', authenticate, async (req, res, next) => {
  try {
    const fact = await STEMFunFact.findById(req.params.id)
    if (!fact) {
      return res.status(404).json({ error: 'Fun fact not found' })
    }

    fact.likes += 1
    await fact.save()

    res.json({
      success: true,
      likes: fact.likes,
    })
  } catch (error) {
    next(error)
  }
})

module.exports = router
