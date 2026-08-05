import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const dbUrl = process.env.DATABASE_URL || "postgresql://postgres.hhiebocggswckheutnfz:B-est%402567%26@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres"
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: dbUrl,
    },
  },
})

async function main() {
  const password123 = await bcrypt.hash('password123', 12)

  // 1. Users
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

  // Clean existing demo data for clean idempotent seed
  await prisma.activity.deleteMany({})
  await prisma.milestone.deleteMany({})
  await prisma.project.deleteMany({})
  await prisma.deal.deleteMany({})
  await prisma.contact.deleteMany({})
  await prisma.company.deleteMany({})

  // 2. Companies
  const acme = await prisma.company.create({
    data: {
      name: 'Acme Technologies',
      website: 'acme.tech',
      industry: 'SaaS / Enterprise',
      size: '100-500',
      city: 'San Francisco',
      notes: 'Key enterprise account for digital transformation.',
    },
  })

  const globex = await prisma.company.create({
    data: {
      name: 'Globex Innovations',
      website: 'globex.io',
      industry: 'Fintech',
      size: '50-200',
      city: 'New York',
      notes: 'Retainer client interested in mobile UX expansion.',
    },
  })

  const initech = await prisma.company.create({
    data: {
      name: 'Initech Software',
      website: 'initech.com',
      industry: 'Cybersecurity',
      size: '500+',
      city: 'Austin',
    },
  })

  // 3. Contacts & Leads
  const sarah = await prisma.contact.create({
    data: {
      firstName: 'Sarah',
      lastName: 'Connor',
      email: 'sarah@acme.tech',
      phone: '+1 415 555 0199',
      title: 'VP of Technology',
      linkedIn: 'linkedin.com/in/sarahconnor',
      leadScore: 88,
      leadStatus: 'QUALIFIED',
      companyId: acme.id,
      ownerId: admin.id,
    },
  })

  const john = await prisma.contact.create({
    data: {
      firstName: 'John',
      lastName: 'Wick',
      email: 'john@globex.io',
      phone: '+1 212 555 0144',
      title: 'Chief Product Officer',
      leadScore: 72,
      leadStatus: 'CONTACTED',
      companyId: globex.id,
      ownerId: manager.id,
    },
  })

  const leadContact = await prisma.contact.create({
    data: {
      firstName: 'Bruce',
      lastName: 'Wayne',
      email: 'bruce@wayneenterprises.com',
      phone: '+1 312 555 0177',
      title: 'Managing Director',
      leadScore: 45,
      leadStatus: 'NEW',
      notes: 'Inbound inquiry via website form looking for digital agency partner.',
      ownerId: admin.id,
    },
  })

  // 4. Deals
  const deal1 = await prisma.deal.create({
    data: {
      title: 'Acme Enterprise Platform Redesign',
      value: 85000,
      stage: 'NEGOTIATION',
      probability: 80,
      closeDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      contactId: sarah.id,
      companyId: acme.id,
      ownerId: admin.id,
    },
  })

  const deal2 = await prisma.deal.create({
    data: {
      title: 'Globex Mobile App Revamp',
      value: 45000,
      stage: 'PROPOSAL',
      probability: 60,
      closeDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
      contactId: john.id,
      companyId: globex.id,
      ownerId: manager.id,
    },
  })

  const deal3 = await prisma.deal.create({
    data: {
      title: 'Initech Cloud Infrastructure Retainer',
      value: 120000,
      stage: 'CLOSED_WON',
      probability: 100,
      contactId: sarah.id,
      companyId: initech.id,
      ownerId: admin.id,
    },
  })

  // 5. Projects & Retainers
  const project1 = await prisma.project.create({
    data: {
      name: 'Initech Cloud Infrastructure Retainer',
      type: 'RETAINER',
      status: 'ACTIVE',
      retainerAmount: 15000,
      retainerDay: 1,
      startDate: new Date(),
      companyId: initech.id,
      ownerId: admin.id,
      milestones: {
        create: [
          { title: 'Q3 AWS Security Audit', dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), completed: false },
          { title: 'DevOps Pipeline Automation', dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), completed: false },
        ],
      },
    },
  })

  // 6. Activities & Meetings & Tasks
  await prisma.activity.create({
    data: {
      type: 'CALL',
      title: 'Discovery call with Sarah Connor',
      description: 'Discussed Q3 technical requirements and timeline.',
      contactId: sarah.id,
      dealId: deal1.id,
      ownerId: admin.id,
    },
  })

  await prisma.activity.create({
    data: {
      type: 'MEETING',
      title: 'Proposal Review & Architecture Walkthrough',
      description: 'Google Meet review of proposed cloud architecture.',
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      outcome: 'https://meet.google.com/abc-defg-hij',
      contactId: john.id,
      dealId: deal2.id,
      ownerId: manager.id,
    },
  })

  await prisma.activity.create({
    data: {
      type: 'TASK',
      title: 'Send revised commercial terms to Sarah Connor',
      dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      contactId: sarah.id,
      dealId: deal1.id,
      ownerId: admin.id,
    },
  })

  console.log('✅ DITH-CRM Database Seeded Successfully!')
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
