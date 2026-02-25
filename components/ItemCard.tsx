'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { togglePacked, removeItem } from '@/app/actions/items'
import EditItemModal from './EditItemModal'

const CATEGORY_COLORS: Record<string, string> = {
  Tops: 'bg-blue-100 text-blue-700',
  Bottoms: 'bg-indigo-100 text-indigo-700',
  Footwear: 'bg-amber-100 text-amber-700',
  Outerwear: 'bg-cyan-100 text-cyan-700',
  Underwear: 'bg-pink-100 text-pink-700',
  Accessories: 'bg-purple-100 text-purple-700',
  Toiletries: 'bg-teal-100 text-teal-700',
}

const CATEGORY_EMOJI: Record<string, string> = {
  Tops: '👕',
  Bottoms: '👖',
  Footwear: '👟',
  Outerwear: '🧥',
  Underwear: '🩲',
  Accessories: '👜',
  Toiletries: '🧴',
}

type Props = {
  collectionItemId: string
  collectionId: string
  itemId: string
  category: string
  name: string | null
  imageUrl: string | null
  quantity: number
  isPacked: boolean
}

export default function ItemCard({
  collectionItemId,
  collectionId,
  itemId,
  category,
  name,
  imageUrl,
  quantity,
  isPacked,
}: Props) {
  const [optimisticPacked, setOptimisticPacked] = useState(isPacked)
  const [menuOpen, setMenuOpen] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const menuRef = useRef<HTMLDivElement>(null)
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setOptimisticPacked(isPacked)
  }, [isPacked])

  // Close dropdown when clicking outside (desktop)
  useEffect(() => {
    if (!menuOpen) return
    function onPointerDown(e: PointerEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [menuOpen])

  function handleToggle() {
    const currentValue = optimisticPacked
    setOptimisticPacked(!currentValue)
    startTransition(async () => {
      await togglePacked(collectionItemId, currentValue, collectionId)
      router.refresh()
    })
  }

  function handleDelete() {
    setMenuOpen(false)
    startTransition(async () => {
      await removeItem(collectionItemId, collectionId, itemId)
      router.refresh()
    })
  }

  // Long press — mobile trigger
  function onTouchStart() {
    longPressTimer.current = setTimeout(() => setMenuOpen(true), 500)
  }
  function onTouchEnd() {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current)
      longPressTimer.current = null
    }
  }

  const colorClass = CATEGORY_COLORS[category] ?? 'bg-zinc-100 text-zinc-600'

  return (
    <>
      <div
        className={`relative group bg-white border rounded-2xl overflow-hidden transition-all select-none ${
          optimisticPacked ? 'border-zinc-100 opacity-60' : 'border-zinc-200'
        }`}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onTouchMove={onTouchEnd}
        onTouchCancel={onTouchEnd}
      >
        {/* ── 3-dot button (desktop hover) ── */}
        <div
          ref={menuRef}
          className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setMenuOpen((v) => !v) }}
            className="bg-white/90 backdrop-blur-sm border border-zinc-200 rounded-lg p-1 text-zinc-500 hover:text-zinc-900 shadow-sm transition"
          >
            <MoreHorizontal size={14} />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-1 bg-white border border-zinc-200 rounded-xl shadow-lg p-1 min-w-[130px] z-20">
              <button
                onClick={(e) => { e.stopPropagation(); setMenuOpen(false); setShowEdit(true) }}
                className="w-full flex items-center gap-2 text-sm text-zinc-700 px-3 py-2 rounded-lg hover:bg-zinc-50 transition"
              >
                <Pencil size={13} />
                Edit
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleDelete() }}
                disabled={isPending}
                className="w-full flex items-center gap-2 text-sm text-red-600 px-3 py-2 rounded-lg hover:bg-red-50 transition disabled:opacity-50"
              >
                <Trash2 size={13} />
                Remove
              </button>
            </div>
          )}
        </div>

        {/* ── Long-press overlay (mobile) ── */}
        {menuOpen && (
          <>
            <div
              className="fixed inset-0 z-40 group-hover:hidden"
              onClick={() => setMenuOpen(false)}
            />
            <div className="absolute inset-0 z-30 bg-black/30 rounded-2xl flex items-center justify-center gap-3 group-hover:hidden">
              <button
                onClick={(e) => { e.stopPropagation(); setMenuOpen(false); setShowEdit(true) }}
                className="flex flex-col items-center gap-1 bg-white rounded-xl px-5 py-3 shadow-lg text-zinc-800"
              >
                <Pencil size={18} />
                <span className="text-xs font-medium">Edit</span>
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleDelete() }}
                disabled={isPending}
                className="flex flex-col items-center gap-1 bg-white rounded-xl px-5 py-3 shadow-lg text-red-600 disabled:opacity-50"
              >
                <Trash2 size={18} />
                <span className="text-xs font-medium">Remove</span>
              </button>
            </div>
          </>
        )}

        {/* Photo */}
        <div className="relative w-full aspect-square bg-zinc-100">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={name ?? category}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 50vw, 33vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-3xl select-none">
              {CATEGORY_EMOJI[category] ?? '📦'}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${colorClass} mb-1`}>
              {category}
            </span>
            {name && <p className="text-xs text-zinc-700 truncate">{name}</p>}
            {quantity > 1 && <p className="text-xs text-zinc-400 mt-0.5">×{quantity}</p>}
          </div>

          <button
            onClick={handleToggle}
            disabled={isPending}
            aria-label={optimisticPacked ? 'Mark as unpacked' : 'Mark as packed'}
            className={`shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition ${
              optimisticPacked
                ? 'bg-zinc-900 border-zinc-900'
                : 'bg-white border-zinc-300 hover:border-zinc-500'
            } disabled:opacity-50`}
          >
            {optimisticPacked && (
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M2 5l2.5 2.5L8 2.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {showEdit && (
        <EditItemModal
          itemId={itemId}
          collectionItemId={collectionItemId}
          collectionId={collectionId}
          category={category}
          name={name}
          imageUrl={imageUrl}
          quantity={quantity}
          onClose={() => setShowEdit(false)}
        />
      )}
    </>
  )
}
