import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/auth'

export async function DELETE(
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

    await prisma.$transaction(async (tx) => {
      // Soft delete the module
      await tx.module.update({
        where: { id: params.id },
        data: { isDeleted: true }
      })

      // Create audit log
      await tx.auditLog.create({
        data: {
          action: 'DELETE',
          actorId: session.user.id,
          moduleId: params.id,
        }
      })
    })

    return NextResponse.json({
      message: 'Module deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting module:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}