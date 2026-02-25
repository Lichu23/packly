# ✈️ Travel Wardrobe Manager — Project Overview

## What We're Building

A web application to organize and manage the clothing and accessories you pack for trips. You can create named collections (e.g. "Paris Summer 2025"), add items with a category, optional name, and photo, and reuse items across multiple collections without duplicating them. An AI assistant helps suggest what to pack based on your past trips.

---

## Core Features

### 1. Collections
- Create a collection with a custom name (e.g. "Business Trip NYC", "Weekend Getaway")
- Each collection acts as a packing list
- View, edit, and delete collections

### 2. Items
- Each item has:
  - **Category** (e.g. Tops, Bottoms, Footwear, Outerwear, Underwear, Accessories, Toiletries)
  - **Name** (optional, e.g. "Blue linen shirt")
  - **Photo** (uploaded image stored in the cloud)
- Items always belong to at least one collection
- Items can be **reused across collections** — like forwarding a WhatsApp message. The original item is shared, not duplicated. If you update the photo or name, it updates everywhere.

### 3. AI Suggestions (Groq API)
The AI suggestion panel does two things combined:
- **Frequency analysis** — surfaces items you've packed most across all your past collections ("You almost always bring your white sneakers")
- **Gap detection** — compares the current collection against similar past ones and flags what's missing ("In your last 3 beach trips you had sunscreen — it's not in this one")

---

## Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Framework | **Next.js 15** (App Router) | Modern React with server components, built-in API routes to keep keys server-side, and free deployment on Vercel |
| Styling | **Tailwind CSS** | Utility-first, fast to build clean minimal UIs |
| Database | **Supabase** (PostgreSQL) | Free tier, real PostgreSQL, instant REST API, built-in auth, and Storage for images |
| Image Storage | **Supabase Storage** | Simple bucket-based storage, 1 GB free, direct URL access |
| AI | **Groq API** (Llama 3.3-70b) | Free tier, extremely fast inference, more than capable for list analysis and suggestions |
| Deployment | **Vercel** | Zero-config Next.js deployment, free tier, global CDN |

---

## Database Schema

### `collections`
Stores each packing list a user creates.

| Column | Type | Description |
|---|---|---|
| `id` | uuid | Primary key |
| `name` | text | Collection name (e.g. "Tokyo Trip") |
| `created_at` | timestamp | Auto-generated |

### `items`
The master catalog of all items ever created.

| Column | Type | Description |
|---|---|---|
| `id` | uuid | Primary key |
| `category` | text | Item category |
| `name` | text | Optional display name |
| `image_url` | text | URL from Supabase Storage |
| `created_at` | timestamp | Auto-generated |

### `collection_items`
The join table that links items to collections. This is what enables item reuse — the item record is shared, only the relationship is created.

| Column | Type | Description |
|---|---|---|
| `id` | uuid | Primary key |
| `collection_id` | uuid | FK → collections |
| `item_id` | uuid | FK → items |
| `added_at` | timestamp | When it was added to this collection |

---

## Project Structure

```
travel-wardrobe/
├── app/
│   ├── page.tsx                  # Home — list all collections
│   ├── collections/
│   │   ├── new/page.tsx          # Create new collection
│   │   └── [id]/
│   │       ├── page.tsx          # Collection detail — items grid
│   │       └── suggest/page.tsx  # AI suggestions panel
│   └── api/
│       └── suggest/route.ts      # Server route → Groq API call
├── components/
│   ├── CollectionCard.tsx
│   ├── ItemCard.tsx
│   ├── AddItemModal.tsx          # Upload photo + pick category
│   ├── ReuseItemModal.tsx        # Browse existing items to reuse
│   └── SuggestionPanel.tsx
├── lib/
│   ├── supabase.ts               # Supabase client
│   └── groq.ts                  # Groq API helper
└── public/
```

---

## How Item Reuse Works

When adding items to a collection you get two options:

1. **Create new item** — upload a photo, pick a category, optionally name it. Creates a new record in `items` and links it to the current collection via `collection_items`.

2. **Reuse existing item** — browse a searchable grid of all items from your other collections. Selecting one inserts a new row in `collection_items` pointing to the same `item_id`. One item, many collections — no duplication.

---

## How AI Suggestions Work

When you open the suggestion panel for a collection:

1. The app fetches all items in the current collection plus all items from every other collection (with frequency counts).
2. This data is sent to the **Groq API** via a secure Next.js server route (your API key never touches the browser).
3. The Llama 3.3-70b model receives a structured prompt asking it to:
   - List frequently packed items not yet in the current collection
   - Identify gaps by comparing with collections that have a similar category mix
4. Suggestions are returned as a list of items you can add to the collection in one click.

---

## Development Roadmap

| Phase | What |
|---|---|
| 1 | Supabase project setup — tables, storage bucket, RLS policies |
| 2 | Next.js 15 app scaffold — Tailwind config, Supabase client |
| 3 | Collections CRUD — create, list, view, delete |
| 4 | Items — upload photo, pick category, add to collection |
| 5 | Item reuse — browse & link existing items |
| 6 | AI suggestions — Groq API route + suggestion UI |
| 7 | Polish — loading states, empty states, mobile layout |

---

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GROQ_API_KEY=your_groq_api_key
```

> Note: `GROQ_API_KEY` is server-only (no `NEXT_PUBLIC_` prefix) so it is never exposed to the browser.

---

*Ready to start building — begin with Phase 1: Supabase setup.*
