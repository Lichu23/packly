'use client'

import { useState } from 'react'
import { signOut } from '@/app/actions/auth'

export default function LogoutButton() {
  const [loading, setLoading] = useState(false)

  async function handleSignOut() {
    setLoading(true)
    await signOut()
  }

  return (
    <button
      onClick={handleSignOut}
      disabled={loading}
      className="text-sm text-zinc-500 hover:text-zinc-900 transition disabled:opacity-50"
    >
      {loading ? 'Signing out...' : 'Sign out'}
    </button>
  )
}
