import Link from 'next/link'
import { deleteCollection } from '@/app/actions/collections'
import DeleteCollectionButton from './DeleteCollectionButton'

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

type Props = {
  collection: {
    id: string
    name: string
    destination: string
    trip_type: string
    start_date: string | null
    end_date: string | null
    packed_count: number
    total_count: number
  }
}

export default function CollectionCard({ collection }: Props) {
  const { id, name, destination, trip_type, start_date, end_date, packed_count, total_count } = collection
  const colorClass = TRIP_TYPE_COLORS[trip_type] ?? TRIP_TYPE_COLORS.other
  const startFormatted = formatDate(start_date)
  const endFormatted = formatDate(end_date)

  return (
    <div className="group relative bg-white border border-zinc-200 rounded-2xl p-5 hover:border-zinc-300 hover:shadow-sm transition-all flex flex-col gap-3">
      <Link href={`/collections/${id}`} className="absolute inset-0 rounded-2xl" aria-label={`Open ${name}`} />

      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-semibold text-zinc-900 truncate">{name}</h2>
          <p className="text-sm text-zinc-500 truncate mt-0.5">{destination}</p>
        </div>
        <span className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full capitalize ${colorClass}`}>
          {trip_type}
        </span>
      </div>

      {(startFormatted || endFormatted) && (
        <p className="text-xs text-zinc-400">
          {startFormatted && endFormatted
            ? `${startFormatted} → ${endFormatted}`
            : startFormatted ?? endFormatted}
        </p>
      )}

      <div className="flex items-center justify-between mt-auto pt-2 border-t border-zinc-100">
        <span className="text-xs text-zinc-500">
          {total_count === 0
            ? 'No items yet'
            : `${packed_count} / ${total_count} packed`}
        </span>
        <DeleteCollectionButton collectionId={id} />
      </div>
    </div>
  )
}
