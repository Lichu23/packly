import { createCollection } from '@/app/actions/collections'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

const TRIP_TYPES = [
  { value: 'vacation', label: 'Vacation' },
  { value: 'business', label: 'Business' },
  { value: 'weekend', label: 'Weekend Getaway' },
  { value: 'adventure', label: 'Adventure' },
  { value: 'other', label: 'Other' },
]

export default function NewCollectionPage() {
  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="max-w-lg mx-auto px-4 py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 transition mb-8"
        >
          <ChevronLeft size={16} />
          Back
        </Link>

        <h1 className="text-2xl font-bold text-zinc-900 mb-1">New collection</h1>
        <p className="text-sm text-zinc-500 mb-8">Create a packing list for your next trip.</p>

        <form action={createCollection} className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-5">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-zinc-700 mb-1.5">
              Collection name <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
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
              defaultValue=""
              className="w-full px-3 py-2.5 rounded-lg border border-zinc-200 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent transition bg-white appearance-none"
            >
              <option value="" disabled>Select a trip type</option>
              {TRIP_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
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
                className="w-full px-3 py-2.5 rounded-lg border border-zinc-200 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent transition"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full bg-zinc-900 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-zinc-700 transition"
            >
              Create collection
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
