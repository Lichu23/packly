'use client'

import { useEffect } from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center text-center px-4">
      <p className="text-5xl font-bold text-zinc-200 mb-4 select-none">!</p>
      <h1 className="text-xl font-bold text-zinc-900 mb-2">Something went wrong</h1>
      <p className="text-sm text-zinc-500 mb-8">An unexpected error occurred. Please try again.</p>
      <button
        onClick={reset}
        className="text-sm font-medium bg-zinc-900 text-white px-4 py-2.5 rounded-xl hover:bg-zinc-700 transition"
      >
        Try again
      </button>
    </div>
  )
}
