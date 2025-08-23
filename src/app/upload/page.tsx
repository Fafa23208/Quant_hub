'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface Software {
  id: string
  name: string
  slug: string
}

export default function UploadPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [softwares, setSoftwares] = useState<Software[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [formData, setFormData] = useState({
    moduleType: '',
    title: '',
    version: '',
    description: '',
    readme: '',
    softwareId: '',
    analyserUsage: '',
    file: null as File | null,
  })

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    }
  }, [status, router])

  useEffect(() => {
    fetchSoftwares()
  }, [])

  const fetchSoftwares = async () => {
    try {
      const response = await fetch('/api/softwares')
      const data = await response.json()
      setSoftwares(data.softwares || [])
    } catch (error) {
      console.error('Error fetching softwares:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const submitData = new FormData()
      submitData.append('moduleType', formData.moduleType)
      submitData.append('title', formData.title)
      submitData.append('version', formData.version)
      submitData.append('description', formData.description)
      submitData.append('readme', formData.readme)
      if (formData.softwareId) {
        submitData.append('softwareId', formData.softwareId)
      }
      if (formData.analyserUsage) {
        submitData.append('analyserUsage', formData.analyserUsage)
      }
      if (formData.file) {
        submitData.append('file', formData.file)
      }

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: submitData,
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess('Module uploaded successfully! ' + 
          (data.status === 'APPROVED' ? 'It has been approved and is now available for download.' : 
           'It is pending review by an administrator.'))
        setFormData({
          moduleType: '',
          title: '',
          version: '',
          description: '',
          readme: '',
          softwareId: '',
          analyserUsage: '',
          file: null,
        })
      } else {
        setError(data.error || 'Upload failed')
      }
    } catch (error) {
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    setFormData(prev => ({ ...prev, file }))
  }

  if (status === 'loading') {
    return <div className="container mx-auto px-4 py-8">Loading...</div>
  }

  if (!session) {
    return null
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>Upload Module</CardTitle>
          <CardDescription>
            Share your quantum chemistry automation module with the community
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="moduleType">Module Type *</Label>
              <Select 
                value={formData.moduleType} 
                onValueChange={(value) => handleInputChange('moduleType', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select module type" />
                </SelectTrigger>
                <SelectContent>
                  {session.user.role === 'ADMIN' && (
                    <SelectItem value="CORE">QC Core</SelectItem>
                  )}
                  <SelectItem value="BACKEND">Backend</SelectItem>
                  <SelectItem value="ANALYSER">Analyser</SelectItem>
                </SelectContent>
              </Select>
              {session.user.role !== 'ADMIN' && (
                <p className="text-sm text-muted-foreground">
                  Note: Only administrators can upload QC Core modules.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="Module name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="version">Version *</Label>
              <Input
                id="version"
                value={formData.version}
                onChange={(e) => handleInputChange('version', e.target.value)}
                placeholder="1.0.0"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Brief description of the module"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="readme">README/Documentation</Label>
              <Textarea
                id="readme"
                value={formData.readme}
                onChange={(e) => handleInputChange('readme', e.target.value)}
                placeholder="Detailed documentation, installation instructions, usage examples..."
                rows={8}
              />
            </div>

            {(['BACKEND', 'ANALYSER'].includes(formData.moduleType)) && (
              <div className="space-y-2">
                <Label htmlFor="softwareId">Compatible Software *</Label>
                <Select 
                  value={formData.softwareId} 
                  onValueChange={(value) => handleInputChange('softwareId', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select compatible software" />
                  </SelectTrigger>
                  <SelectContent>
                    {softwares.map((software) => (
                      <SelectItem key={software.id} value={software.id}>
                        {software.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {formData.moduleType === 'ANALYSER' && (
              <div className="space-y-2">
                <Label htmlFor="analyserUsage">Analyser Usage</Label>
                <Textarea
                  id="analyserUsage"
                  value={formData.analyserUsage}
                  onChange={(e) => handleInputChange('analyserUsage', e.target.value)}
                  placeholder="What does this analyser do? What physical quantities does it calculate? What input/output formats does it support?"
                  rows={4}
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="file">Module File *</Label>
              <Input
                id="file"
                type="file"
                onChange={handleFileChange}
                accept=".zip,.tar.gz,.tgz"
                required
              />
              <p className="text-sm text-muted-foreground">
                Accepted formats: .zip, .tar.gz, .tgz (max {process.env.NEXT_PUBLIC_MAX_UPLOAD_MB || 200}MB)
              </p>
            </div>

            {error && (
              <div className="p-3 text-sm text-red-600 bg-red-50 rounded">{error}</div>
            )}

            {success && (
              <div className="p-3 text-sm text-green-600 bg-green-50 rounded">{success}</div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Uploading...' : 'Upload Module'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}