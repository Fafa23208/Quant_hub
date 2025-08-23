import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const type = searchParams.get('type')
    const software = searchParams.get('software')
    const query = searchParams.get('query')
    const sort = searchParams.get('sort') || 'updated'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '12')

    const where: any = {
      status: 'APPROVED',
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

    const orderBy: any = {}
    switch (sort) {
      case 'downloads':
        orderBy.downloads = 'desc'
        break
      case 'title':
        orderBy.title = 'asc'
        break
      case 'created':
        orderBy.createdAt = 'desc'
        break
      default:
        orderBy.updatedAt = 'desc'
    }

    const offset = (page - 1) * limit

    const [modules, total] = await Promise.all([
      prisma.module.findMany({
        where,
        orderBy,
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
    console.error('Error fetching modules:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}