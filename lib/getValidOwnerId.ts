import prisma from '@/lib/db'

export async function getValidOwnerId(ownerId?: string | null): Promise<string | null> {
  if (ownerId) {
    const existing = await prisma.user.findUnique({ where: { id: ownerId } })
    if (existing) return existing.id
  }

  // Fallback to first available admin or registered user in DB
  const defaultUser = await prisma.user.findFirst({
    orderBy: { createdAt: 'asc' },
  })

  return defaultUser ? defaultUser.id : null
}
