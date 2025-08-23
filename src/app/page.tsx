import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center">
      <div className="mx-auto max-w-4xl px-4 text-center">
        <h1 className="mb-6 text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
          QC Modules Hub
        </h1>
        <p className="mb-8 text-lg leading-8 text-gray-600">
          A comprehensive library for Quantum Chemistry Automation modules.
          Discover, download, and share QC Core frameworks, Backend adapters,
          and Analysis tools for various quantum chemistry software packages.
        </p>
        <div className="flex items-center justify-center gap-x-6">
          <Button asChild size="lg">
            <Link href="/download/core">Browse Modules</Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link href="/auth/signin">Get Started</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}