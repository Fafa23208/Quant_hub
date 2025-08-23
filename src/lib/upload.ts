import path from 'path'
import fs from 'fs/promises'
import { calculateSHA256 } from './utils'

export async function saveUploadedFile(
  file: File,
  moduleId: string
): Promise<{
  filename: string
  size: number
  sha256: string
  storagePath: string
}> {
  const uploadDir = process.env.UPLOAD_DIR || '/tmp/uploads'
  const moduleDir = path.join(uploadDir, moduleId)
  
  // Ensure directory exists
  await fs.mkdir(moduleDir, { recursive: true })
  
  // Generate safe filename
  const filename = file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
  const storagePath = path.join(moduleDir, filename)
  
  // Read file content
  const buffer = Buffer.from(await file.arrayBuffer())
  
  // Calculate SHA256
  const sha256 = calculateSHA256(buffer)
  
  // Write file to storage
  await fs.writeFile(storagePath, buffer)
  
  return {
    filename,
    size: buffer.length,
    sha256,
    storagePath: storagePath,
  }
}

export async function deleteUploadedFile(storagePath: string): Promise<void> {
  try {
    await fs.unlink(storagePath)
    
    // Try to remove the parent directory if empty
    const dir = path.dirname(storagePath)
    try {
      await fs.rmdir(dir)
    } catch {
      // Ignore if directory is not empty
    }
  } catch (error) {
    console.error('Error deleting file:', error)
  }
}

export function isValidFileType(filename: string): boolean {
  const allowedExtensions = ['.zip', '.tar.gz', '.tgz']
  return allowedExtensions.some(ext => filename.toLowerCase().endsWith(ext))
}

export function isValidFileSize(size: number): boolean {
  const maxSize = (parseInt(process.env.MAX_UPLOAD_MB || '200') * 1024 * 1024)
  return size <= maxSize
}