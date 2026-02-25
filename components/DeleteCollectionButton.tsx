'use client'

import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { deleteCollection } from '@/app/actions/collections'

export default function DeleteCollectionButton({ collectionId }: { collectionId: string }) {
  const [loading, setLoading] = useState(false)

  async function handleDelete(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    if (!confirm('Delete this collection? This cannot be undone.')) return
    setLoading(true)
    await deleteCollection(collectionId)
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="relative z-10 p-1.5 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-50 transition disabled:opacity-40"
      aria-label="Delete collection"
    >
      <Trash2 size={14} />
    </button>
  )
}
