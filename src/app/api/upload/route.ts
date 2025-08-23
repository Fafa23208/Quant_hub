import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/auth'
import { saveUploadedFile, isValidFileType, isValidFileSize } from '@/lib/upload'

const uploadSchema = z.object({
  moduleType: z.enum(['CORE', 'BACKEND', 'ANALYSER']),
  title: z.string().min(1, 'Title is required'),
  version: z.string().min(1, 'Version is required'),
  description: z.string().min(1, 'Description is required'),
  readme: z.string().optional(),
  softwareId: z.string().optional(),
  analyserUsage: z.string().optional(),
})

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const formData = await req.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return NextResponse.json(
        { error: 'File is required' },
        { status: 400 }
      )
    }

    // Validate file
    if (!isValidFileType(file.name)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only .zip, .tar.gz, .tgz files are allowed' },
        { status: 400 }
      )
    }

    if (!isValidFileSize(file.size)) {
      return NextResponse.json(
        { error: `File too large. Maximum size is ${process.env.MAX_UPLOAD_MB || 200}MB` },
        { status: 400 }
      )
    }

    // Parse other form data
    const formDataObj = {
      moduleType: formData.get('moduleType'),
      title: formData.get('title'),
      version: formData.get('version'),
      description: formData.get('description'),
      readme: formData.get('readme'),
      softwareId: formData.get('softwareId'),
      analyserUsage: formData.get('analyserUsage'),
    }

    const validatedData = uploadSchema.parse(formDataObj)

    // Check permissions for CORE modules
    if (validatedData.moduleType === 'CORE' && session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Only admins can upload CORE modules' },
        { status: 403 }
      )
    }

    // Validate software requirement for BACKEND and ANALYSER
    if (['BACKEND', 'ANALYSER'].includes(validatedData.moduleType) && !validatedData.softwareId) {
      return NextResponse.json(
        { error: 'Software selection is required for Backend and Analyser modules' },
        { status: 400 }
      )
    }

    // Start database transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create module record
      const module = await tx.module.create({
        data: {
          type: validatedData.moduleType,
          title: validatedData.title,
          version: validatedData.version,
          description: validatedData.description,
          readme: validatedData.readme,
          uploaderId: session.user.id,
          softwareId: validatedData.softwareId,
          status: session.user.role === 'ADMIN' ? 'APPROVED' : 'PENDING',
        }
      })

      // Save uploaded file
      const fileInfo = await saveUploadedFile(file, module.id)

      // Create file record
      const fileRecord = await tx.file.create({
        data: {
          moduleId: module.id,
          filename: fileInfo.filename,
          mime: file.type,
          size: fileInfo.size,
          sha256: fileInfo.sha256,
          storagePath: fileInfo.storagePath,
        }
      })

      // Create audit log
      await tx.auditLog.create({
        data: {
          action: 'CREATE',
          actorId: session.user.id,
          moduleId: module.id,
        }
      })

      return { module, file: fileRecord }
    })

    return NextResponse.json({
      message: 'Module uploaded successfully',
      moduleId: result.module.id,
      status: result.module.status,
    })
  } catch (error) {
    console.error('Upload error:', error)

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