import prisma from '@/lib/db'

export type ActivityType = 'CONTACT' | 'DEAL' | 'COMPANY' | 'PROJECT' | 'MILESTONE'

interface LogActivityParams {
  title: string
  description?: string
  type: ActivityType
  userId: string
  contactId?: string
  dealId?: string
  companyId?: string
  projectId?: string
}

export async function logActivity({
  title,
  description,
  type,
  userId,
  contactId,
  dealId,
  companyId,
  projectId,
}: LogActivityParams) {
  try {
    return await prisma.activity.create({
      data: {
        title,
        description,
        type,
        ownerId: userId,
        contactId,
        dealId,
        companyId,
        projectId,
      },
    })
  } catch (err) {
    console.error('[logActivity] Failed to log activity:', err)
  }
}
