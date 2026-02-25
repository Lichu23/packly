'use client'

import { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { X, Search } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { reuseItem } from '@/app/actions/items'

const CATEGORIES = [
  'All',
  'Tops',
  'Bottoms',
  'Footwear',
  'Outerwear',
  'Underwear',
  'Accessories',
  'Toiletries',
]

const CATEGORY_EMOJI: Record<string, string> = {
  Tops: '👕',
  Bottoms: '👖',
  Footwear: '👟',
  Outerwear: '🧥',
  Underwear: '🩲',
  Accessories: '👜',
  Toiletries: '🧴',
}

type Item = {
  id: string
  category: string
  name: string | null
  image_url: string | null
}

type Props = {
  collectionId: string
  onClose: () => void
}

export default function ReuseItemModal({ collectionId, onClose }: Props) {
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Item | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  useEffect(() => {
    async function fetchItems() {
      const supabase = createClient()
      const { data } = await supabase
        .from('items')
        .select('id, category, name, image_url')
        .order('created_at', { ascending: false })
      setItems(data ?? [])
      setLoading(false)
    }
    fetchItems()
  }, [])

  const filtered = items.filter((item) => {
    const matchCat = categoryFilter === 'All' || item.category === categoryFilter
    const matchSearch =
      !search ||
      item.name?.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  function handleSelect(item: Item) {
    setSelected(item)
    setQuantity(1)
    setError(null)
  }

  function handleConfirm() {
    if (!selected) return
    setError(null)
    startTransition(async () => {
      const result = await reuseItem(selected.id, collectionId, quantity)
      if (result?.error) {
        setError(result.error)
      } else {
        onClose()
        router.refresh()
      }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 w-full max-w-lg bg-white rounded-2xl shadow-xl flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-4 shrink-0">
          <h2 className="text-base font-semibold text-zinc-900">Reuse existing item</h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-700 transition">
            <X size={18} />
          </button>
        </div>

        {selected ? (
          /* — Quantity step — */
          <div className="p-6 pt-2 space-y-4">
            <div className="flex items-center gap-3 bg-zinc-50 rounded-xl p-3">
              {selected.image_url ? (
                <img
                  src={selected.image_url}
                  alt=""
                  className="w-12 h-12 rounded-lg object-cover shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-zinc-100 flex items-center justify-center text-xl shrink-0">
                  {CATEGORY_EMOJI[selected.category] ?? '📦'}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-medium text-zinc-900 truncate">
                  {selected.name || selected.category}
                </p>
                {selected.name && (
                  <p className="text-xs text-zinc-400">{selected.category}</p>
                )}
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-zinc-500 mb-1.5 block">Quantity</label>
              <div className="inline-flex items-center gap-3 border border-zinc-200 rounded-lg px-3 py-1.5">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="text-zinc-500 hover:text-zinc-900 w-5 h-5 flex items-center justify-center text-base leading-none transition"
                >
                  −
                </button>
                <span className="text-sm font-medium text-zinc-900 w-4 text-center">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="text-zinc-500 hover:text-zinc-900 w-5 h-5 flex items-center justify-center text-base leading-none transition"
                >
                  +
                </button>
              </div>
            </div>

            {error && <p className="text-xs text-red-500">{error}</p>}

            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setSelected(null)}
                className="text-sm text-zinc-500 hover:text-zinc-900 px-4 py-2 transition"
              >
                Back
              </button>
              <button
                onClick={handleConfirm}
                disabled={isPending}
                className="text-sm font-medium bg-zinc-900 text-white px-4 py-2 rounded-lg hover:bg-zinc-700 transition disabled:opacity-50"
              >
                {isPending ? 'Adding…' : 'Add to collection'}
              </button>
            </div>
          </div>
        ) : (
          /* — Browse step — */
          <>
            <div className="px-6 pb-4 space-y-3 shrink-0">
              {/* Search */}
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Search items…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full text-sm pl-8 pr-3 py-2 border border-zinc-200 rounded-lg outline-none focus:border-zinc-400 transition placeholder:text-zinc-300"
                />
              </div>

              {/* Category filter */}
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`text-xs px-2.5 py-1 rounded-full border transition ${
                      categoryFilter === cat
                        ? 'bg-zinc-900 text-white border-zinc-900'
                        : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Items grid */}
            <div className="overflow-y-auto flex-1 px-6 pb-6">
              {loading ? (
                <div className="py-10 text-center text-sm text-zinc-400">Loading…</div>
              ) : filtered.length === 0 ? (
                <div className="py-10 text-center text-sm text-zinc-400">
                  {items.length === 0
                    ? 'No items yet. Create your first item in any collection.'
                    : 'No items match your search.'}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {filtered.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleSelect(item)}
                      className="flex flex-col items-start gap-1.5 p-2 rounded-xl border border-zinc-200 hover:border-zinc-400 hover:bg-zinc-50 transition text-left"
                    >
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt=""
                          className="w-full aspect-square object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-full aspect-square rounded-lg bg-zinc-100 flex items-center justify-center text-2xl">
                          {CATEGORY_EMOJI[item.category] ?? '📦'}
                        </div>
                      )}
                      <div className="w-full min-w-0">
                        <p className="text-xs font-medium text-zinc-700 truncate">
                          {item.name || item.category}
                        </p>
                        {item.name && (
                          <p className="text-xs text-zinc-400 truncate">{item.category}</p>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
