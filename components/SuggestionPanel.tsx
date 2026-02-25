'use client'

import { useEffect, useState, useTransition } from 'react'
import { Sparkles, Plus, Loader2, PackageSearch } from 'lucide-react'
import { reuseItem } from '@/app/actions/items'

type SuggestedItem = {
  item_id: string
  category: string
  name: string | null
}

type Suggestions = {
  frequent: SuggestedItem[]
  gaps: SuggestedItem[]
  noHistory?: boolean
  error?: string
}

const CATEGORY_COLORS: Record<string, string> = {
  Tops: 'bg-blue-100 text-blue-700',
  Bottoms: 'bg-indigo-100 text-indigo-700',
  Footwear: 'bg-amber-100 text-amber-700',
  Outerwear: 'bg-cyan-100 text-cyan-700',
  Underwear: 'bg-pink-100 text-pink-700',
  Accessories: 'bg-purple-100 text-purple-700',
  Toiletries: 'bg-teal-100 text-teal-700',
}

export default function SuggestionPanel({ collectionId }: { collectionId: string }) {
  const [suggestions, setSuggestions] = useState<Suggestions | null>(null)
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [added, setAdded] = useState<Set<string>>(new Set())
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    fetch('/api/suggest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ collectionId }),
    })
      .then((res) => res.json())
      .then((data: Suggestions) => {
        if (data.error) setFetchError(data.error)
        else setSuggestions(data)
      })
      .catch(() => setFetchError('Failed to load suggestions'))
      .finally(() => setLoading(false))
  }, [collectionId])

  function handleAdd(itemId: string) {
    startTransition(async () => {
      await reuseItem(itemId, collectionId, 1)
      setAdded((prev) => new Set(prev).add(itemId))
    })
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <Loader2 size={32} className="text-zinc-400 animate-spin mb-3" />
        <p className="text-sm text-zinc-500">Analyzing your packing history…</p>
      </div>
    )
  }

  if (fetchError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center bg-white border border-dashed border-zinc-200 rounded-2xl">
        <p className="text-sm font-medium text-zinc-500">Something went wrong</p>
        <p className="text-xs text-zinc-400 mt-1">Try again later.</p>
      </div>
    )
  }

  if (suggestions?.noHistory) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center bg-white border border-dashed border-zinc-200 rounded-2xl">
        <PackageSearch size={36} className="text-zinc-300 mb-3" />
        <p className="text-sm font-medium text-zinc-500">No past trips yet</p>
        <p className="text-xs text-zinc-400 mt-1">
          Pack a few collections first and we'll suggest items for your next trip.
        </p>
      </div>
    )
  }

  const allEmpty =
    suggestions && suggestions.frequent.length === 0 && suggestions.gaps.length === 0

  if (allEmpty) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center bg-white border border-dashed border-zinc-200 rounded-2xl">
        <Sparkles size={36} className="text-zinc-300 mb-3" />
        <p className="text-sm font-medium text-zinc-500">You're all set!</p>
        <p className="text-xs text-zinc-400 mt-1">
          Nothing new to suggest — your collection looks complete.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {suggestions?.frequent && suggestions.frequent.length > 0 && (
        <SuggestionSection
          title="Frequently packed"
          description="Items you usually bring on similar trips"
          items={suggestions.frequent}
          added={added}
          onAdd={handleAdd}
          isPending={isPending}
        />
      )}
      {suggestions?.gaps && suggestions.gaps.length > 0 && (
        <SuggestionSection
          title="Gaps detected"
          description="Items typically needed for this kind of trip"
          items={suggestions.gaps}
          added={added}
          onAdd={handleAdd}
          isPending={isPending}
        />
      )}
    </div>
  )
}

function SuggestionSection({
  title,
  description,
  items,
  added,
  onAdd,
  isPending,
}: {
  title: string
  description: string
  items: SuggestedItem[]
  added: Set<string>
  onAdd: (id: string) => void
  isPending: boolean
}) {
  return (
    <div>
      <div className="mb-3">
        <h2 className="text-base font-semibold text-zinc-900">{title}</h2>
        <p className="text-xs text-zinc-400 mt-0.5">{description}</p>
      </div>
      <div className="space-y-2">
        {items.map((item) => {
          const isAdded = added.has(item.item_id)
          const colorClass = CATEGORY_COLORS[item.category] ?? 'bg-zinc-100 text-zinc-600'
          return (
            <div
              key={item.item_id}
              className="flex items-center justify-between bg-white border border-zinc-200 rounded-xl px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${colorClass}`}>
                  {item.category}
                </span>
                <span className="text-sm text-zinc-700">{item.name ?? 'Unnamed item'}</span>
              </div>
              <button
                onClick={() => onAdd(item.item_id)}
                disabled={isAdded || isPending}
                className={`flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg transition ${
                  isAdded
                    ? 'bg-zinc-100 text-zinc-400 cursor-default'
                    : 'bg-zinc-900 text-white hover:bg-zinc-700 cursor-pointer'
                }`}
              >
                {isAdded ? (
                  'Added'
                ) : (
                  <>
                    <Plus size={12} />
                    Add
                  </>
                )}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
