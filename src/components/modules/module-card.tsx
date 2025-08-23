import Link from 'next/link'
import { Download, Calendar, User } from 'lucide-react'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate, formatBytes } from '@/lib/utils'

interface ModuleCardProps {
  module: {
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
}

export function ModuleCard({ module }: ModuleCardProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-lg">{module.title}</h3>
            <p className="text-sm text-muted-foreground">v{module.version}</p>
          </div>
          <div className="flex gap-1">
            <Badge variant="secondary">{module.type}</Badge>
            {module.software && (
              <Badge variant="outline">{module.software.name}</Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1">
        <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
          {module.description}
        </p>
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
          <div className="flex items-center gap-1">
            <User className="h-3 w-3" />
            {module.uploader.name || module.uploader.email}
          </div>
          <div className="flex items-center gap-1">
            <Download className="h-3 w-3" />
            {module.downloads}
          </div>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Calendar className="h-3 w-3" />
          {formatDate(module.updatedAt)}
        </div>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full">
          <Link href={`/modules/${module.id}`}>View Details</Link>
        </Button>
      </CardFooter>
    </Card>
  )
}