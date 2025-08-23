import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const module = await prisma.module.findFirst({
      where: {
        id: params.id,
        status: 'APPROVED',
        isDeleted: false,
      },
      include: {
        uploader: {
          select: { name: true, email: true }
        },
        software: {
          select: { name: true, slug: true }
        },
        files: {
          select: {
            id: true,
            filename: true,
            mime: true,
            size: true,
            sha256: true,
            createdAt: true,
          }
        }
      }
    })

    if (!module) {
      return NextResponse.json(
        { error: 'Module not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ module })
  } catch (error) {
    console.error('Error fetching module:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}