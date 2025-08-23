import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/auth'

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
          status: 'APPROVED',
          rejectReason: null,
        }
      })

      // Create audit log
      await tx.auditLog.create({
        data: {
          action: 'APPROVE',
          actorId: session.user.id,
          moduleId: params.id,
        }
      })
    })

    return NextResponse.json({
      message: 'Module approved successfully'
    })
  } catch (error) {
    console.error('Error approving module:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}