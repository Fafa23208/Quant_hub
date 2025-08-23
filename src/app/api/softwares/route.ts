import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const softwares = await prisma.software.findMany({
      orderBy: { name: 'asc' }
    })

    return NextResponse.json({ softwares })
  } catch (error) {
    console.error('Error fetching softwares:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}