'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Download, Calendar, User, Hash, HardDrive } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate, formatBytes } from '@/lib/utils'

interface Module {
  id: string
  title: string
  version: string
  description: string
  readme?: string
  type: string
  downloads: number
  createdAt: string
  updatedAt: string
  uploader: {
    name?: string | null
    email: string
  }
  software?: {
    name: string
    slug: string
  } | null
  files: Array<{
    id: string
    filename: string
    mime: string
    size: number
    sha256: string
    createdAt: string
  }>
}

export default function ModuleDetailPage() {
  const params = useParams()
  const [module, setModule] = useState<Module | null>(null)
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    if (params.id) {
      fetchModule(params.id as string)
    }
  }, [params.id])

  const fetchModule = async (id: string) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/modules/${id}`)
      if (response.ok) {
        const data = await response.json()
        setModule(data.module)
      }
    } catch (error) {
      console.error('Error fetching module:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async () => {
    if (!module) return

    try {
      setDownloading(true)
      const response = await fetch(`/api/modules/${module.id}/download`)
      
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.style.display = 'none'
        a.href = url
        a.download = module.files[0]?.filename || `${module.title}-${module.version}.zip`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }
    } catch (error) {
      console.error('Error downloading:', error)
    } finally {
      setDownloading(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Loading...</div>
      </div>
    )
  }

  if (!module) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">Module not found</div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">{module.title}</h1>
            <p className="text-xl text-muted-foreground">v{module.version}</p>
          </div>
          <div className="flex gap-2">
            <Badge variant="secondary" className="text-sm">
              {module.type}
            </Badge>
            {module.software && (
              <Badge variant="outline" className="text-sm">
                {module.software.name}
              </Badge>
            )}
          </div>
        </div>
        <p className="text-lg text-muted-foreground mb-6">{module.description}</p>
        
        <Button 
          onClick={handleDownload} 
          disabled={downloading || module.files.length === 0}
          className="mb-6"
        >
          <Download className="mr-2 h-4 w-4" />
          {downloading ? 'Downloading...' : 'Download Module'}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          {module.readme && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Documentation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none">
                  <pre className="whitespace-pre-wrap text-sm">
                    {module.readme}
                  </pre>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Files</CardTitle>
            </CardHeader>
            <CardContent>
              {module.files.map((file) => (
                <div key={file.id} className="border rounded p-4 mb-4 last:mb-0">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{file.filename}</h4>
                    <span className="text-sm text-muted-foreground">
                      {formatBytes(file.size)}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Hash className="h-4 w-4" />
                      <span className="font-mono text-xs break-all">
                        {file.sha256}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      {formatDate(file.createdAt)}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Module Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4" />
                <span className="text-muted-foreground">Uploaded by:</span>
                <span>{module.uploader.name || module.uploader.email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Download className="h-4 w-4" />
                <span className="text-muted-foreground">Downloads:</span>
                <span>{module.downloads}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4" />
                <span className="text-muted-foreground">Updated:</span>
                <span>{formatDate(module.updatedAt)}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4" />
                <span className="text-muted-foreground">Created:</span>
                <span>{formatDate(module.createdAt)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}