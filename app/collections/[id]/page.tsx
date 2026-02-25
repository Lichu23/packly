import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, Package, Sparkles, Pencil } from 'lucide-react'
import ItemCard from '@/components/ItemCard'
import AddItemOptions from '@/components/AddItemOptions'

const TRIP_TYPE_COLORS: Record<string, string> = {
  business: 'bg-blue-100 text-blue-700',
  vacation: 'bg-emerald-100 text-emerald-700',
  weekend: 'bg-violet-100 text-violet-700',
  adventure: 'bg-orange-100 text-orange-700',
  other: 'bg-zinc-100 text-zinc-600',
}

function formatDate(dateStr: string | null) {
  if (!dateStr) return null
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: collection } = await supabase
    .from('collections')
    .select('*')
    .eq('id', id)
    .eq('user_id', user!.id)
    .single()

  if (!collection) notFound()

  const { data: collectionItems } = await supabase
    .from('collection_items')
    .select('id, quantity, is_packed, items(id, category, name, image_url)')
    .eq('collection_id', id)
    .order('added_at', { ascending: true })

  const items = collectionItems ?? []
  const total = items.length
  const packed = items.filter((ci) => ci.is_packed).length

  const colorClass = TRIP_TYPE_COLORS[collection.trip_type] ?? TRIP_TYPE_COLORS.other
  const startFormatted = formatDate(collection.start_date)
  const endFormatted = formatDate(collection.end_date)

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 transition mb-8"
        >
          <ChevronLeft size={16} />
          All collections
        </Link>

        {/* Collection header */}
        <div className="bg-white border border-zinc-200 rounded-2xl p-6 mb-8">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h1 className="text-2xl font-bold text-zinc-900">{collection.name}</h1>
              <p className="text-zinc-500 mt-1">{collection.destination}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${colorClass}`}>
                {collection.trip_type}
              </span>
              <Link
                href={`/collections/${id}/edit`}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition"
                aria-label="Edit collection"
              >
                <Pencil size={14} />
              </Link>
            </div>
          </div>

          {(startFormatted || endFormatted) && (
            <p className="text-sm text-zinc-400 mb-4">
              {startFormatted && endFormatted
                ? `${startFormatted} → ${endFormatted}`
                : startFormatted ?? endFormatted}
            </p>
          )}

          <div className="flex items-center justify-between">
            <span className="text-sm text-zinc-500">
              {total === 0 ? 'No items yet' : `${packed} / ${total} packed`}
            </span>
            {total > 0 && (
              <div className="w-40 h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-zinc-900 rounded-full transition-all"
                  style={{ width: `${Math.round((packed / total) * 100)}%` }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Items section */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-base font-semibold text-zinc-900">Items</h2>
          <div className="flex items-center gap-2">
            <Link
              href={`/collections/${id}/suggest`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 border border-zinc-200 bg-white hover:bg-zinc-50 px-3 py-1.5 rounded-lg transition"
            >
              <Sparkles size={13} />
              AI Suggestions
            </Link>
            <AddItemOptions collectionId={id} />
          </div>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-white border border-dashed border-zinc-200 rounded-2xl">
            <Package size={36} className="text-zinc-300 mb-3" />
            <p className="text-sm font-medium text-zinc-500">No items yet</p>
            <p className="text-xs text-zinc-400 mt-1">Hit "Add item" to start packing.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {items.map((ci) => {
              const item = Array.isArray(ci.items) ? ci.items[0] : ci.items
              if (!item) return null
              return (
                <ItemCard
                  key={ci.id}
                  collectionItemId={ci.id}
                  collectionId={id}
                  itemId={item.id}
                  category={item.category}
                  name={item.name}
                  imageUrl={item.image_url}
                  quantity={ci.quantity}
                  isPacked={ci.is_packed}
                />
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
