import { createClient } from '@/lib/supabase/server'
import { groq, SUGGESTION_MODEL, buildSuggestionPrompt } from '@/lib/groq'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const { collectionId } = body

  if (!collectionId) {
    return NextResponse.json({ error: 'collectionId is required' }, { status: 400 })
  }

  // Fetch current collection (verify ownership)
  const { data: currentCollection } = await supabase
    .from('collections')
    .select('*')
    .eq('id', collectionId)
    .eq('user_id', user.id)
    .single()

  if (!currentCollection) {
    return NextResponse.json({ error: 'Collection not found' }, { status: 404 })
  }

  // Fetch current collection's items
  const { data: currentCollectionItems } = await supabase
    .from('collection_items')
    .select('items(id, category, name)')
    .eq('collection_id', collectionId)

  const currentItemIds = new Set(
    (currentCollectionItems ?? []).map((ci) => {
      const item = Array.isArray(ci.items) ? ci.items[0] : ci.items
      return item?.id
    }).filter(Boolean) as string[]
  )

  const currentItemLabels = (currentCollectionItems ?? [])
    .map((ci) => {
      const item = Array.isArray(ci.items) ? ci.items[0] : ci.items
      return item ? `${item.category}: ${item.name ?? 'unnamed'}` : null
    })
    .filter(Boolean) as string[]

  // Fetch user's full item library, excluding items already in this collection
  const { data: allItems } = await supabase
    .from('items')
    .select('id, category, name')
    .eq('user_id', user.id)

  const availableItems = (allItems ?? []).filter((item) => !currentItemIds.has(item.id))

  if (availableItems.length === 0) {
    return NextResponse.json({ frequent: [], gaps: [] })
  }

  // Fetch past collections (excluding current), most recent first
  const { data: pastCollections } = await supabase
    .from('collections')
    .select('id, name, destination, trip_type, start_date, end_date')
    .eq('user_id', user.id)
    .neq('id', collectionId)
    .order('created_at', { ascending: false })
    .limit(10)

  if (!pastCollections || pastCollections.length === 0) {
    return NextResponse.json({ frequent: [], gaps: [], noHistory: true })
  }

  // Fetch items for past collections
  const pastCollectionIds = pastCollections.map((c) => c.id)

  const { data: pastCollectionItems } = await supabase
    .from('collection_items')
    .select('collection_id, items(id, category, name)')
    .in('collection_id', pastCollectionIds)

  const pastItemsByCollection: Record<string, string[]> = {}
  for (const ci of pastCollectionItems ?? []) {
    const item = Array.isArray(ci.items) ? ci.items[0] : ci.items
    if (item) {
      if (!pastItemsByCollection[ci.collection_id]) {
        pastItemsByCollection[ci.collection_id] = []
      }
      pastItemsByCollection[ci.collection_id].push(`${item.category}: ${item.name ?? 'unnamed'}`)
    }
  }

  const pastTrips = pastCollections.map((c) => ({
    ...c,
    itemLabels: pastItemsByCollection[c.id] ?? [],
  }))

  const prompt = buildSuggestionPrompt(
    {
      name: currentCollection.name,
      destination: currentCollection.destination,
      trip_type: currentCollection.trip_type,
      start_date: currentCollection.start_date,
      end_date: currentCollection.end_date,
      currentItemLabels,
    },
    pastTrips,
    availableItems
  )

  try {
    const completion = await groq.chat.completions.create({
      model: SUGGESTION_MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 1000,
    })

    const content = completion.choices[0]?.message?.content ?? '{}'

    // Strip any markdown code fences if the model adds them
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    const jsonStr = jsonMatch ? jsonMatch[0] : '{}'

    const result = JSON.parse(jsonStr)

    return NextResponse.json({
      frequent: result.frequent ?? [],
      gaps: result.gaps ?? [],
    })
  } catch (err) {
    console.error('Groq suggestion error:', err)
    return NextResponse.json({ error: 'AI suggestion failed' }, { status: 500 })
  }
}
