import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronLeft, Sparkles } from 'lucide-react'
import SuggestionPanel from '@/components/SuggestionPanel'

export default async function SuggestPage({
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
    .select('name, destination')
    .eq('id', id)
    .eq('user_id', user!.id)
    .single()

  if (!collection) notFound()

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <Link
          href={`/collections/${id}`}
          className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 transition mb-8"
        >
          <ChevronLeft size={16} />
          Back to collection
        </Link>

        <div className="flex items-center gap-2.5 mb-2">
          <Sparkles size={20} className="text-zinc-900" />
          <h1 className="text-2xl font-bold text-zinc-900">AI Suggestions</h1>
        </div>
        <p className="text-sm text-zinc-500 mb-8">
          Based on your past trips to{' '}
          <span className="font-medium text-zinc-700">{collection.destination}</span>
        </p>

        <SuggestionPanel collectionId={id} />
      </div>
    </div>
  )
}
