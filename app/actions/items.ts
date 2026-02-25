'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function createItem(formData: FormData) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const collectionId = formData.get('collection_id') as string
  const category = formData.get('category') as string
  const name = (formData.get('name') as string) || null
  const quantity = parseInt(formData.get('quantity') as string, 10) || 1
  const imageFile = formData.get('image') as File | null

  let image_url: string | null = null

  if (imageFile && imageFile.size > 0) {
    const ext = imageFile.name.split('.').pop()
    const path = `${user.id}/${crypto.randomUUID()}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('item-photos')
      .upload(path, imageFile, { contentType: imageFile.type })

    if (uploadError) {
      return { error: uploadError.message }
    }

    const { data: urlData } = supabase.storage
      .from('item-photos')
      .getPublicUrl(path)

    image_url = urlData.publicUrl
  }

  const { data: item, error: itemError } = await supabase
    .from('items')
    .insert({ user_id: user.id, category, name, image_url })
    .select('id')
    .single()

  if (itemError) {
    return { error: itemError.message }
  }

  const { error: ciError } = await supabase
    .from('collection_items')
    .insert({
      collection_id: collectionId,
      item_id: item.id,
      quantity,
      is_packed: false,
    })

  if (ciError) {
    return { error: ciError.message }
  }

  revalidatePath(`/collections/${collectionId}`)
}

export async function reuseItem(itemId: string, collectionId: string, quantity: number) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Verify user owns the item
  const { data: item } = await supabase
    .from('items')
    .select('id')
    .eq('id', itemId)
    .eq('user_id', user.id)
    .single()

  if (!item) {
    return { error: 'Item not found' }
  }

  const { error } = await supabase
    .from('collection_items')
    .insert({ collection_id: collectionId, item_id: itemId, quantity, is_packed: false })

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/collections/${collectionId}`)
}

export async function removeItem(collectionItemId: string, collectionId: string, itemId: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { error } = await supabase
    .from('collection_items')
    .delete()
    .eq('id', collectionItemId)

  if (error) {
    return { error: error.message }
  }

  // Check if the item is still referenced by any other collection
  const { count } = await supabase
    .from('collection_items')
    .select('id', { count: 'exact', head: true })
    .eq('item_id', itemId)

  if (count === 0) {
    // Item is now orphaned — fetch its image_url then delete the record
    const { data: item } = await supabase
      .from('items')
      .select('image_url')
      .eq('id', itemId)
      .eq('user_id', user.id)
      .single()

    await supabase.from('items').delete().eq('id', itemId).eq('user_id', user.id)

    // Non-blocking storage cleanup
    if (item?.image_url) {
      const storagePath = item.image_url.split('/item-photos/')[1]
      if (storagePath) {
        await supabase.storage.from('item-photos').remove([storagePath])
      }
    }
  }

  revalidatePath(`/collections/${collectionId}`)
}

export async function updateItem(
  itemId: string,
  collectionItemId: string,
  collectionId: string,
  formData: FormData
) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const name = (formData.get('name') as string) || null
  const category = formData.get('category') as string
  const quantity = parseInt(formData.get('quantity') as string, 10) || 1
  const imageFile = formData.get('image') as File | null

  const itemUpdate: { name: string | null; category: string; image_url?: string } = { name, category }

  if (imageFile && imageFile.size > 0) {
    const ext = imageFile.name.split('.').pop()
    const path = `${user.id}/${crypto.randomUUID()}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('item-photos')
      .upload(path, imageFile, { contentType: imageFile.type })

    if (uploadError) return { error: uploadError.message }

    const { data: urlData } = supabase.storage.from('item-photos').getPublicUrl(path)
    itemUpdate.image_url = urlData.publicUrl
  }

  const { error: itemError } = await supabase
    .from('items')
    .update(itemUpdate)
    .eq('id', itemId)
    .eq('user_id', user.id)

  if (itemError) return { error: itemError.message }

  const { error: ciError } = await supabase
    .from('collection_items')
    .update({ quantity })
    .eq('id', collectionItemId)

  if (ciError) return { error: ciError.message }

  revalidatePath(`/collections/${collectionId}`)
}

export async function togglePacked(collectionItemId: string, currentValue: boolean, collectionId: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { error } = await supabase
    .from('collection_items')
    .update({ is_packed: !currentValue })
    .eq('id', collectionItemId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/collections/${collectionId}`)
}
