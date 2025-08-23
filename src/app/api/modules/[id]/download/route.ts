import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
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
        files: true
      }
    })

    if (!module || module.files.length === 0) {
      return NextResponse.json(
        { error: 'Module or file not found' },
        { status: 404 }
      )
    }

    const file = module.files[0] // Get the first (and typically only) file

    try {
      const fileBuffer = await readFile(file.storagePath)
      
      // Increment download count
      await prisma.module.update({
        where: { id: params.id },
        data: { downloads: { increment: 1 } }
      })

      return new NextResponse(fileBuffer, {
        status: 200,
        headers: {
          'Content-Type': file.mime || 'application/octet-stream',
          'Content-Disposition': `attachment; filename="${file.filename}"`,
          'Content-Length': file.size.toString(),
        }
      })
    } catch (fileError) {
      console.error('Error reading file:', fileError)
      return NextResponse.json(
        { error: 'File not accessible' },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('Error in download:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}