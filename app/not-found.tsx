import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center text-center px-4">
      <p className="text-6xl font-bold text-zinc-200 mb-4 select-none">404</p>
      <h1 className="text-xl font-bold text-zinc-900 mb-2">Page not found</h1>
      <p className="text-sm text-zinc-500 mb-8">
        This page doesn't exist or you don't have access.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 border border-zinc-200 bg-white hover:bg-zinc-50 px-4 py-2.5 rounded-xl transition"
      >
        <ChevronLeft size={15} />
        Back to home
      </Link>
    </div>
  )
}
