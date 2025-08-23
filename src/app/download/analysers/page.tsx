'use client'

import { useState, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ModuleCard } from '@/components/modules/module-card'
import { Search } from 'lucide-react'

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
    filename: string
    size: number
    sha256: string
  }>
}

export default function AnalysersDownloadPage() {
  const [modules, setModules] = useState<Module[]>([])
  const [softwares, setSoftwares] = useState<Software[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('updated')
  const [selectedSoftware, setSelectedSoftware] = useState<string>('')

  useEffect(() => {
    fetchSoftwares()
  }, [])

  useEffect(() => {
    fetchModules()
  }, [query, sort, selectedSoftware])

  const fetchSoftwares = async () => {
    try {
      const response = await fetch('/api/softwares')
      const data = await response.json()
      setSoftwares(data.softwares || [])
    } catch (error) {
      console.error('Error fetching softwares:', error)
    }
  }

  const fetchModules = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        type: 'ANALYSER',
        ...(query && { query }),
        ...(selectedSoftware && { software: selectedSoftware }),
        sort,
      })
      
      const response = await fetch(`/api/modules?${params}`)
      const data = await response.json()
      setModules(data.modules || [])
    } catch (error) {
      console.error('Error fetching modules:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Analyser Modules</h1>
        <p className="text-muted-foreground">
          Analysis tools for extracting and calculating physical quantities from QC outputs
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
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="updated">Recently Updated</SelectItem>
            <SelectItem value="created">Recently Added</SelectItem>
            <SelectItem value="downloads">Most Downloaded</SelectItem>
            <SelectItem value="title">Alphabetical</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p>Loading modules...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((module) => (
            <ModuleCard key={module.id} module={module} />
          ))}
          {modules.length === 0 && (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              No modules found.
            </div>
          )}
        </div>
      )}
    </div>
  )
}