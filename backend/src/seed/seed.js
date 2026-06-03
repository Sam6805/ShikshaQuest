const { connectDb } = require('../db/connect')
const { seedData } = require('./seedData')

async function seed() {
  await connectDb()
  const { student, teacher, admin } = await seedData({ wipe: true })

  // eslint-disable-next-line no-console
  console.log('[seed] done:', {
    student: student.email,
    teacher: teacher.email,
    admin: admin.email,
  })

  process.exit(0)
}

seed().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err)
  process.exit(1)
})

