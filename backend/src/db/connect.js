const mongoose = require('mongoose')
const { env } = require('../config/env')

async function connectDb() {
  mongoose.set('strictQuery', true)
  if (process.env.USE_INMEMORY_MONGO === 'true') {
    const { MongoMemoryServer } = require('mongodb-memory-server')
    const mem = await MongoMemoryServer.create()
    const uri = mem.getUri()
    await mongoose.connect(uri)
    // eslint-disable-next-line no-console
    console.log('[db] connected (in-memory)')
    return
  }

  await mongoose.connect(env.MONGODB_URI)
  // eslint-disable-next-line no-console
  console.log('[db] connected')
}

module.exports = { connectDb }

