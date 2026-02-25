import { createClient } from '@/lib/supabase/server'
import CollectionCard from '@/components/CollectionCard'
import Link from 'next/link'
import { Plus, Luggage } from 'lucide-react'

export default async function HomePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: collections } = await supabase
    .from('collections')
    .select('id, name, destination, trip_type, start_date, end_date')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false })

  // Fetch packed progress for all collections at once
  const collectionIds = collections?.map((c) => c.id) ?? []

  const { data: collectionItems } = collectionIds.length > 0
    ? await supabase
        .from('collection_items')
        .select('collection_id, is_packed')
        .in('collection_id', collectionIds)
    : { data: [] }

  const progressByCollection = collectionIds.reduce<
    Record<string, { packed: number; total: number }>
  >((acc, id) => {
    const items = collectionItems?.filter((ci) => ci.collection_id === id) ?? []
    acc[id] = { total: items.length, packed: items.filter((ci) => ci.is_packed).length }
    return acc
  }, {})

  const collectionsWithProgress = (collections ?? []).map((c) => ({
    ...c,
    packed_count: progressByCollection[c.id]?.packed ?? 0,
    total_count: progressByCollection[c.id]?.total ?? 0,
  }))

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900">My collections</h1>
            <p className="text-sm text-zinc-500 mt-1">
              {collectionsWithProgress.length === 0
                ? 'Create your first packing list'
                : `${collectionsWithProgress.length} collection${collectionsWithProgress.length !== 1 ? 's' : ''}`}
            </p>
          </div>
          <Link
            href="/collections/new"
            className="inline-flex items-center gap-2 bg-zinc-900 text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-zinc-700 transition"
          >
            <Plus size={16} />
            New collection
          </Link>
        </div>

        {collectionsWithProgress.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center bg-white border border-dashed border-zinc-200 rounded-2xl">
            <Luggage size={44} className="text-zinc-300 mb-4" />
            <p className="text-base font-medium text-zinc-600">No collections yet</p>
            <p className="text-sm text-zinc-400 mt-1 mb-6">
              Start by creating a packing list for your next trip.
            </p>
            <Link
              href="/collections/new"
              className="inline-flex items-center gap-2 bg-zinc-900 text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-zinc-700 transition"
            >
              <Plus size={16} />
              Create your first collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {collectionsWithProgress.map((collection) => (
              <CollectionCard key={collection.id} collection={collection} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
