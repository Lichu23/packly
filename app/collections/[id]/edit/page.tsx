import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { updateCollection } from '@/app/actions/collections'

const TRIP_TYPES = [
  { value: 'vacation', label: 'Vacation' },
  { value: 'business', label: 'Business' },
  { value: 'weekend', label: 'Weekend Getaway' },
  { value: 'adventure', label: 'Adventure' },
  { value: 'other', label: 'Other' },
]

export default async function EditCollectionPage({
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

  const updateCollectionWithId = updateCollection.bind(null, id)

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="max-w-lg mx-auto px-4 py-10">
        <Link
          href={`/collections/${id}`}
          className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 transition mb-8"
        >
          <ChevronLeft size={16} />
          Back to collection
        </Link>

        <h1 className="text-2xl font-bold text-zinc-900 mb-1">Edit collection</h1>
        <p className="text-sm text-zinc-500 mb-8">Update your packing list details.</p>

        <form
          action={updateCollectionWithId}
          className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-5"
        >
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-zinc-700 mb-1.5">
              Collection name <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              defaultValue={collection.name}
              placeholder="e.g. Tokyo Spring 2025"
              className="w-full px-3 py-2.5 rounded-lg border border-zinc-200 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent transition"
            />
          </div>

          <div>
            <label htmlFor="destination" className="block text-sm font-medium text-zinc-700 mb-1.5">
              Destination <span className="text-red-500">*</span>
            </label>
            <input
              id="destination"
              name="destination"
              type="text"
              required
              defaultValue={collection.destination}
              placeholder="e.g. Tokyo, Japan"
              className="w-full px-3 py-2.5 rounded-lg border border-zinc-200 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent transition"
            />
          </div>

          <div>
            <label htmlFor="trip_type" className="block text-sm font-medium text-zinc-700 mb-1.5">
              Trip type <span className="text-red-500">*</span>
            </label>
            <select
              id="trip_type"
              name="trip_type"
              required
              defaultValue={collection.trip_type}
              className="w-full px-3 py-2.5 rounded-lg border border-zinc-200 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent transition bg-white appearance-none"
            >
              {TRIP_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="start_date" className="block text-sm font-medium text-zinc-700 mb-1.5">
                Start date
              </label>
              <input
                id="start_date"
                name="start_date"
                type="date"
                defaultValue={collection.start_date ?? ''}
                className="w-full px-3 py-2.5 rounded-lg border border-zinc-200 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent transition"
              />
            </div>
            <div>
              <label htmlFor="end_date" className="block text-sm font-medium text-zinc-700 mb-1.5">
                End date
              </label>
              <input
                id="end_date"
                name="end_date"
                type="date"
                defaultValue={collection.end_date ?? ''}
                className="w-full px-3 py-2.5 rounded-lg border border-zinc-200 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent transition"
              />
            </div>
          </div>

          <div className="pt-2 flex gap-3">
            <Link
              href={`/collections/${id}`}
              className="flex-1 text-center py-2.5 rounded-lg text-sm font-medium text-zinc-600 border border-zinc-200 hover:bg-zinc-50 transition"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="flex-1 bg-zinc-900 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-zinc-700 transition"
            >
              Save changes
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
