import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/auth'

const rejectSchema = z.object({
  reason: z.string().min(1, 'Rejection reason is required'),
})

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      )
    }

    const body = await req.json()
    const { reason } = rejectSchema.parse(body)

    const module = await prisma.module.findUnique({
      where: { id: params.id }
    })

    if (!module) {
      return NextResponse.json(
        { error: 'Module not found' },
        { status: 404 }
      )
    }

    if (module.status !== 'PENDING') {
      return NextResponse.json(
        { error: 'Module is not pending approval' },
        { status: 400 }
      )
    }

    await prisma.$transaction(async (tx) => {
      // Update module status
      await tx.module.update({
        where: { id: params.id },
        data: {
          status: 'REJECTED',
          rejectReason: reason,
        }
      })

      // Create audit log
      await tx.auditLog.create({
        data: {
          action: 'REJECT',
          actorId: session.user.id,
          moduleId: params.id,
          reason,
        }
      })
    })

    return NextResponse.json({
      message: 'Module rejected successfully'
    })
  } catch (error) {
    console.error('Error rejecting module:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}