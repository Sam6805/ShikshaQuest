const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const rateLimit = require('express-rate-limit')
const { env } = require('./config/env')
const { notFound } = require('./middleware/notFound')
const { errorHandler } = require('./middleware/errorHandler')

const { router: healthRoutes } = require('./routes/health')
const { router: authRoutes } = require('./routes/auth')
const { router: lessonRoutes } = require('./routes/lessons')
const { router: quizRoutes } = require('./routes/quizzes')
const { router: analyticsRoutes } = require('./routes/analytics')
const { router: leaderboardRoutes } = require('./routes/leaderboard')
const { router: teacherRoutes } = require('./routes/teacher')
const { router: offlineSyncRoutes } = require('./routes/offlineSync')
const { router: userRoutes } = require('./routes/user')
const { router: devRoutes } = require('./routes/dev')
const missionsRoutes = require('./routes/missions')
const villageRoutes = require('./routes/village')
const challengesRoutes = require('./routes/challenges')
const avatarsRoutes = require('./routes/avatars')
const funFactsRoutes = require('./routes/funFacts')

function createApp() {
  const app = express()

  app.set('trust proxy', 1)

  app.use(helmet())
  app.use(
    cors({
      origin: env.CORS_ORIGIN,
      credentials: true,
    }),
  )
  app.use(express.json({ limit: '512kb' }))
  app.use(morgan('dev'))
  app.use(
    rateLimit({
      windowMs: 60 * 1000,
      limit: 120,
      standardHeaders: true,
      legacyHeaders: false,
    }),
  )

  app.use('/api', healthRoutes)
  app.use('/api', authRoutes)
  app.use('/api', lessonRoutes)
  app.use('/api', quizRoutes)
  app.use('/api', analyticsRoutes)
  app.use('/api', leaderboardRoutes)
  app.use('/api', teacherRoutes)
  app.use('/api', offlineSyncRoutes)
  app.use('/api/user', userRoutes)
  app.use('/api/missions', missionsRoutes)
  app.use('/api/village', villageRoutes)
  app.use('/api/challenges', challengesRoutes)
  app.use('/api/avatars', avatarsRoutes)
  app.use('/api/fun-facts', funFactsRoutes)
  if (process.env.USE_INMEMORY_MONGO === 'true') {
    app.use('/api', devRoutes)
  }

  app.use(notFound)
  app.use(errorHandler)

  return app
}

module.exports = { createApp }

