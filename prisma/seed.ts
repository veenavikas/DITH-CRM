import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  const password123 = await bcrypt.hash('password123', 12)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@dithub.com' },
    update: {},
    create: {
      email: 'admin@dithub.com',
      name: 'Admin User',
      password: password123,
      role: 'ADMIN',
    },
  })

  const manager = await prisma.user.upsert({
    where: { email: 'manager@dithub.com' },
    update: {},
    create: {
      email: 'manager@dithub.com',
      name: 'Manager User',
      password: password123,
      role: 'MANAGER',
    },
  })

  const member = await prisma.user.upsert({
    where: { email: 'member@dithub.com' },
    update: {},
    create: {
      email: 'member@dithub.com',
      name: 'Member User',
      password: password123,
      role: 'MEMBER',
    },
  })

  console.log({ admin, manager, member })
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
