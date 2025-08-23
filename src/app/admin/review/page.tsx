'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { formatDate, formatBytes } from '@/lib/utils'
import { Search, Check, X, Trash2 } from 'lucide-react'

interface Software {
  id: string
  name: string
  slug: string
}

interface Module {
  id: string
  title: string
  version: string
  description: string
  type: string
  createdAt: string
  uploader: {
    name?: string | null
    email: string
  }
  software?: {
    name: string
    slug: string
  } | null
  files: Array<{
    filename: string
    size: number
    sha256: string
  }>
}

export default function AdminReviewPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [modules, setModules] = useState<Module[]>([])
  const [softwares, setSoftwares] = useState<Software[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string>('')
  const [query, setQuery] = useState('')
  const [selectedType, setSelectedType] = useState('')
  const [selectedSoftware, setSelectedSoftware] = useState('')
  const [rejectReason, setRejectReason] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    } else if (status === 'authenticated' && session?.user?.role !== 'ADMIN') {
      router.push('/download/core')
    }
  }, [status, session, router])

  useEffect(() => {
    if (session?.user?.role === 'ADMIN') {
      fetchSoftwares()
      fetchPendingModules()
    }
  }, [session, query, selectedType, selectedSoftware])

  const fetchSoftwares = async () => {
    try {
      const response = await fetch('/api/softwares')
      const data = await response.json()
      setSoftwares(data.softwares || [])
    } catch (error) {
      console.error('Error fetching softwares:', error)
    }
  }

  const fetchPendingModules = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        ...(query && { query }),
        ...(selectedType && { type: selectedType }),
        ...(selectedSoftware && { software: selectedSoftware }),
      })
      
      const response = await fetch(`/api/admin/pending?${params}`)
      const data = await response.json()
      setModules(data.modules || [])
    } catch (error) {
      console.error('Error fetching pending modules:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (moduleId: string) => {
    try {
      setActionLoading(moduleId)
      const response = await fetch(`/api/admin/modules/${moduleId}/approve`, {
        method: 'POST',
      })

      if (response.ok) {
        setModules(prev => prev.filter(m => m.id !== moduleId))
      } else {
        const data = await response.json()
        alert(data.error || 'Failed to approve module')
      }
    } catch (error) {
      alert('An error occurred')
    } finally {
      setActionLoading('')
    }
  }

  const handleReject = async (moduleId: string, reason: string) => {
    try {
      setActionLoading(moduleId)
      const response = await fetch(`/api/admin/modules/${moduleId}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reason }),
      })

      if (response.ok) {
        setModules(prev => prev.filter(m => m.id !== moduleId))
        setRejectReason('')
      } else {
        const data = await response.json()
        alert(data.error || 'Failed to reject module')
      }
    } catch (error) {
      alert('An error occurred')
    } finally {
      setActionLoading('')
    }
  }

  const handleDelete = async (moduleId: string) => {
    if (!confirm('Are you sure you want to delete this module? This action cannot be undone.')) {
      return
    }

    try {
      setActionLoading(moduleId)
      const response = await fetch(`/api/admin/modules/${moduleId}/delete`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setModules(prev => prev.filter(m => m.id !== moduleId))
      } else {
        const data = await response.json()
        alert(data.error || 'Failed to delete module')
      }
    } catch (error) {
      alert('An error occurred')
    } finally {
      setActionLoading('')
    }
  }

  if (status === 'loading') {
    return <div className="container mx-auto px-4 py-8">Loading...</div>
  }

  if (!session || session.user.role !== 'ADMIN') {
    return null
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Module Review</h1>
        <p className="text-muted-foreground">
          Review and approve pending module submissions
        </p>
      </div>

      <div className="mb-6 flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search modules..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={selectedType} onValueChange={setSelectedType}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Types</SelectItem>
            <SelectItem value="CORE">QC Core</SelectItem>
            <SelectItem value="BACKEND">Backend</SelectItem>
            <SelectItem value="ANALYSER">Analyser</SelectItem>
          </SelectContent>
        </Select>
        <Select value={selectedSoftware} onValueChange={setSelectedSoftware}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Software" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Software</SelectItem>
            {softwares.map((software) => (
              <SelectItem key={software.id} value={software.slug}>
                {software.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p>Loading pending modules...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {modules.map((module) => (
            <Card key={module.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-xl">{module.title}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      v{module.version} • by {module.uploader.name || module.uploader.email}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Submitted {formatDate(module.createdAt)}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Badge variant="secondary">{module.type}</Badge>
                    {module.software && (
                      <Badge variant="outline">{module.software.name}</Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">{module.description}</p>
                
                <div className="mb-4">
                  <h4 className="font-medium mb-2">Files:</h4>
                  {module.files.map((file, index) => (
                    <div key={index} className="text-sm text-muted-foreground">
                      {file.filename} ({formatBytes(file.size)})
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => handleApprove(module.id)}
                    disabled={actionLoading === module.id}
                  >
                    <Check className="mr-2 h-4 w-4" />
                    {actionLoading === module.id ? 'Approving...' : 'Approve'}
                  </Button>

                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={actionLoading === module.id}
                      >
                        <X className="mr-2 h-4 w-4" />
                        Reject
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Reject Module</DialogTitle>
                        <DialogDescription>
                          Please provide a reason for rejecting this module.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="reason">Rejection Reason</Label>
                          <Textarea
                            id="reason"
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder="Explain why this module is being rejected..."
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button
                          variant="destructive"
                          onClick={() => handleReject(module.id, rejectReason)}
                          disabled={!rejectReason.trim() || actionLoading === module.id}
                        >
                          {actionLoading === module.id ? 'Rejecting...' : 'Reject Module'}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(module.id)}
                    disabled={actionLoading === module.id}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          
          {modules.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              No pending modules found.
            </div>
          )}
        </div>
      )}
    </div>
  )
}