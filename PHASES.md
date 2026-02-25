# Packly — Implementation Tracker

> Check off tasks as they are completed. Phases must be done in order.

---

## Phase 1 — Supabase Setup ✅
> Done manually in the Supabase dashboard before coding started.

- [x] Supabase project created
- [x] `collections` table created (with `user_id`, `destination`, `trip_type`, `start_date`, `end_date`)
- [x] `items` table created (with `user_id`, `category`, `name`, `image_url`)
- [x] `collection_items` table created (with `quantity`, `is_packed`)
- [x] RLS policies enabled on all 3 tables
- [x] `item-photos` storage bucket created and set to Public
- [x] Email auth enabled in Supabase dashboard
- [x] `.env.local` created with all 3 environment variables

---

## Phase 2 — Scaffold & Config ✅
> Dependencies, clients, middleware, folder structure.

- [x] `@supabase/supabase-js` and `@supabase/ssr` installed
- [x] `groq-sdk` installed
- [x] shadcn/ui initialized (`components.json`, `lib/utils.ts`)
- [x] `lib/supabase/server.ts` — server Supabase client (using `@supabase/ssr` + cookies)
- [x] `lib/supabase/client.ts` — browser Supabase client
- [x] `lib/groq.ts` — Groq client wrapper
- [x] `middleware.ts` — protect all routes, redirect unauthenticated users to `/login`
- [x] `next.config.ts` — add Supabase Storage hostname to `images.remotePatterns`

---

## Phase 3 — Auth ✅
> Login, signup, and session handling. Must be done before any data pages.

- [x] `app/login/page.tsx` — email/password form (sign in + sign up toggle)
- [x] Server Action: `signIn(email, password)`
- [x] Server Action: `signUp(email, password)`
- [x] Server Action: `signOut()`
- [x] Redirect to `/` on successful auth
- [x] Redirect to `/login` if session is missing (handled by middleware)
- [x] Logout button in layout/header

---

## Phase 4 — Collections CRUD ✅
> Create, list, view, and delete collections.

- [x] `app/page.tsx` — fetch and display all user collections in a grid
- [x] `app/collections/new/page.tsx` — form to create a new collection
  - Fields: name, destination, trip type (select), start date, end date
- [x] `components/CollectionCard.tsx` — shows name, destination, dates, trip type badge, packed progress (`X/Y packed`)
- [x] Server Action: `createCollection(formData)`
- [x] Server Action: `deleteCollection(id)`
- [x] `app/collections/[id]/page.tsx` — collection header with metadata + items grid (empty for now)
- [x] Empty state on home page when user has no collections

---

## Phase 5 — Items (Create & Upload) ✅
> Add items to a collection with photo upload.

- [x] `components/AddItemModal.tsx` — dialog with:
  - Category picker (Tops, Bottoms, Footwear, Outerwear, Underwear, Accessories, Toiletries)
  - Optional name input
  - Quantity selector (default 1)
  - Photo upload input
- [x] Image upload to Supabase Storage → save URL to `items.image_url`
- [x] Server Action: `createItem(formData, collectionId)`
- [x] `components/ItemCard.tsx` — shows photo, category badge, name, quantity
- [x] Packed checkbox on ItemCard → toggles `collection_items.is_packed`
- [x] Server Action: `togglePacked(collectionItemId, currentValue)`
- [x] Packed progress counter in collection header (`X/Y packed`)
- [x] Empty state on collection page when no items yet

---

## Phase 6 — Item Reuse ✅
> Browse and link existing items to a new collection without duplicating them.

- [x] `components/ReuseItemModal.tsx` — searchable grid of all user's existing items
  - Filter by category
  - Search by name
  - Shows photo, category, name
- [x] Selecting an item inserts a row into `collection_items` (no new item record)
- [x] Quantity selector in the reuse modal before confirming
- [x] Server Action: `reuseItem(itemId, collectionId, quantity)`
- [x] "Add item" button on collection page opens a choice: **Create new** or **Reuse existing**
  - `components/AddItemOptions.tsx` — dropdown with "Create new" / "Reuse existing"

---

## Phase 7 — AI Suggestions ✅
> Groq-powered packing suggestions based on past trips.

- [x] `app/api/suggest/route.ts` — POST route that:
  - Receives current collection data (items, destination, trip type, dates)
  - Fetches all user's past collections with their items and metadata
  - Builds a structured prompt
  - Calls Groq API (Llama 3.3-70b) server-side
  - Returns JSON with `frequent` and `gaps` arrays
- [x] `lib/groq.ts` — Groq client + prompt builder
- [x] `app/collections/[id]/suggest/page.tsx` — suggestion panel page
- [x] `components/SuggestionPanel.tsx` — two sections:
  - **Frequently packed** — items you usually bring, not in this collection
  - **Gaps detected** — items from similar past trips missing here
- [x] One-click add from suggestion → calls reuse flow
- [x] Loading state while Groq is thinking
- [x] Empty state if no past collections to compare against

---

## Phase 8 — Polish ✅
> Loading states, empty states, mobile layout, and remaining UX.

- [x] Loading skeletons on home page (collections grid)
- [x] Loading skeletons on collection detail page (items grid)
- [x] `app/collections/[id]/edit/page.tsx` — edit collection metadata (name, destination, trip type, dates)
- [x] Server Action: `updateCollection(id, formData)`
- [x] Packed progress bar on collection detail page
- [x] Mobile-first layout pass on all pages
- [x] Global header/navbar with logo, user email, logout button
- [x] `app/layout.tsx` — update metadata (title, description)
- [x] Final review: all empty states, error boundaries, 404 handling

---

## Status Legend

| Symbol | Meaning |
|---|---|
| `- [ ]` | Not started |
| `- [x]` | Done |
| ~~strikethrough~~ | Removed from scope |
