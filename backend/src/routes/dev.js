const express = require('express')
const { seedData } = require('../seed/seedData')

const router = express.Router()

router.post('/dev/seed', async (_req, res, next) => {
  try {
    const { student, teacher, admin } = await seedData({ wipe: true })
    res.json({
      ok: true,
      users: {
        student: student.email,
        teacher: teacher.email,
        admin: admin.email,
      },
    })
  } catch (err) {
    next(err)
  }
})

module.exports = { router }

