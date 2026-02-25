'use client'

import { useState } from 'react'
import { Plus, ChevronDown } from 'lucide-react'
import AddItemModal from './AddItemModal'
import ReuseItemModal from './ReuseItemModal'

type Props = {
  collectionId: string
}

export default function AddItemOptions({ collectionId }: Props) {
  const [showChoice, setShowChoice] = useState(false)
  const [mode, setMode] = useState<'new' | 'reuse' | null>(null)

  function openNew() {
    setShowChoice(false)
    setMode('new')
  }

  function openReuse() {
    setShowChoice(false)
    setMode('reuse')
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowChoice((v) => !v)}
        className="inline-flex items-center gap-1.5 text-sm font-medium bg-zinc-900 text-white px-3 py-1.5 rounded-lg hover:bg-zinc-700 transition"
      >
        <Plus size={15} />
        Add item
        <ChevronDown
          size={13}
          className={`transition-transform duration-150 ${showChoice ? 'rotate-180' : ''}`}
        />
      </button>

      {showChoice && (
        <>
          {/* Click-outside dismissal */}
          <div className="fixed inset-0 z-40" onClick={() => setShowChoice(false)} />
          <div className="absolute right-0 top-full mt-1.5 z-50 bg-white border border-zinc-200 rounded-xl shadow-lg p-1 min-w-[160px]">
            <button
              onClick={openNew}
              className="w-full text-left text-sm px-3 py-2 rounded-lg hover:bg-zinc-50 text-zinc-700 transition"
            >
              Create new
            </button>
            <button
              onClick={openReuse}
              className="w-full text-left text-sm px-3 py-2 rounded-lg hover:bg-zinc-50 text-zinc-700 transition"
            >
              Reuse existing
            </button>
          </div>
        </>
      )}

      {mode === 'new' && (
        <AddItemModal collectionId={collectionId} onClose={() => setMode(null)} />
      )}

      {mode === 'reuse' && (
        <ReuseItemModal collectionId={collectionId} onClose={() => setMode(null)} />
      )}
    </div>
  )
}
