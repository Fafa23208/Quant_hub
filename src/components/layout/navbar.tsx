'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { Button } from '@/components/ui/button'

export function Navbar() {
  const { data: session } = useSession()

  return (
    <nav className="border-b bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link href="/" className="text-xl font-bold">
              QC Modules Hub
            </Link>
            <div className="flex items-center space-x-6">
              <Link
                href="/download/core"
                className="text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                QC Core
              </Link>
              <Link
                href="/download/backends"
                className="text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                Backends
              </Link>
              <Link
                href="/download/analysers"
                className="text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                Analysers
              </Link>
              {session && (
                <Link
                  href="/upload"
                  className="text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                  Upload
                </Link>
              )}
              {session?.user?.role === 'ADMIN' && (
                <Link
                  href="/admin/review"
                  className="text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                  Admin
                </Link>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {session ? (
              <>
                <span className="text-sm text-muted-foreground">
                  {session.user.name || session.user.email}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => signOut()}
                >
                  Sign Out
                </Button>
              </>
            ) : (
              <div className="flex space-x-2">
                <Button variant="outline" size="sm" asChild>
                  <Link href="/auth/signin">Sign In</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href="/auth/signup">Sign Up</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}