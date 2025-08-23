import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(req.url)
    const type = searchParams.get('type')
    const software = searchParams.get('software')
    const query = searchParams.get('query')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')

    const where: any = {
      status: 'PENDING',
      isDeleted: false,
    }

    if (type) {
      where.type = type
    }

    if (software) {
      where.software = {
        slug: software
      }
    }

    if (query) {
      where.OR = [
        { title: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
      ]
    }

    const offset = (page - 1) * limit

    const [modules, total] = await Promise.all([
      prisma.module.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit,
        include: {
          uploader: {
            select: { name: true, email: true }
          },
          software: {
            select: { name: true, slug: true }
          },
          files: {
            select: { filename: true, size: true, sha256: true }
          }
        }
      }),
      prisma.module.count({ where })
    ])

    return NextResponse.json({
      modules,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching pending modules:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}