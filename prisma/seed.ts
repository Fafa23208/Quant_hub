import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Create software entries
  const softwares = [
    { name: 'ORCA', slug: 'orca' },
    { name: 'Gaussian', slug: 'gaussian' },
    { name: 'VASP', slug: 'vasp' },
    { name: 'GAMESS', slug: 'gamess' },
    { name: 'NWChem', slug: 'nwchem' },
    { name: 'Molpro', slug: 'molpro' },
    { name: 'Q-Chem', slug: 'qchem' },
    { name: 'PSI4', slug: 'psi4' },
  ]

  console.log('Creating software entries...')
  for (const software of softwares) {
    await prisma.software.upsert({
      where: { slug: software.slug },
      update: {},
      create: software,
    })
  }

  // Create admin user
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com'
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123!'
  
  console.log('Creating admin user...')
  const hashedPassword = await bcrypt.hash(adminPassword, 10)
  
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: 'Admin',
      role: 'ADMIN',
    },
  })

  // Create a few test users
  console.log('Creating test users...')
  const testUsers = [
    { email: 'user1@example.com', name: 'Test User 1' },
    { email: 'user2@example.com', name: 'Test User 2' },
  ]

  for (const user of testUsers) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: {
        ...user,
        role: 'USER',
      },
    })
  }

  console.log('Seed data created successfully!')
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