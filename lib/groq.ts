import Groq from 'groq-sdk'

export const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
})

export const SUGGESTION_MODEL = 'llama-3.3-70b-versatile'

export type AvailableItem = {
  id: string
  category: string
  name: string | null
}

export type PastCollection = {
  id: string
  name: string
  destination: string
  trip_type: string
  start_date: string | null
  end_date: string | null
  itemLabels: string[]
}

export type CurrentCollection = {
  name: string
  destination: string
  trip_type: string
  start_date: string | null
  end_date: string | null
  currentItemLabels: string[]
}

export function buildSuggestionPrompt(
  current: CurrentCollection,
  pastTrips: PastCollection[],
  availableItems: AvailableItem[]
): string {
  const currentItemsList = current.currentItemLabels.join(', ') || 'none'

  const pastTripsText = pastTrips
    .map((c) => `- "${c.name}" to ${c.destination} (${c.trip_type}): ${c.itemLabels.join(', ') || 'none'}`)
    .join('\n')

  const availableItemsText = availableItems
    .map((item) => `id:${item.id} | ${item.category}: ${item.name ?? 'unnamed'}`)
    .join('\n')

  return `You are a smart packing assistant. Based on a user's packing history, suggest items to add to their current trip.

CURRENT TRIP:
- Name: ${current.name}
- Destination: ${current.destination}
- Trip type: ${current.trip_type}
- Dates: ${current.start_date ?? 'unknown'} to ${current.end_date ?? 'unknown'}
- Items already in this collection: ${currentItemsList}

PAST TRIPS:
${pastTripsText}

USER'S AVAILABLE ITEMS (not yet in this collection):
${availableItemsText}

Based on the packing history, suggest items from the available list that the user should add to this trip.

Return ONLY a JSON object (no markdown, no code fences, no explanation) with this exact structure:
{
  "frequent": [items the user often packs on similar trips, max 5],
  "gaps": [items typically needed for this trip type or destination that are missing, max 5]
}

Each item must have: { "item_id": "...", "category": "...", "name": "..." }
Only use item_id values from the AVAILABLE ITEMS list above. Return only valid JSON.`
}
