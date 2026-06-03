const { env } = require('./config/env')
const { connectDb } = require('./db/connect')
const { createApp } = require('./app')
const { seedData } = require('./seed/seedData')

async function main() {
  await connectDb()

  // Seed the database with demo data if using in-memory MongoDB
  if (process.env.USE_INMEMORY_MONGO === 'true') {
    await seedData({ wipe: true })
    // eslint-disable-next-line no-console
    console.log('[seed] demo data initialized')
  }

  const app = createApp()
  app.listen(env.PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`[server] listening on http://localhost:${env.PORT}`)
  })
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err)
  process.exit(1)
})

