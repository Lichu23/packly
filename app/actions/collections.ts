'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function createCollection(formData: FormData) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const name = formData.get('name') as string
  const destination = formData.get('destination') as string
  const trip_type = formData.get('trip_type') as string
  const start_date = formData.get('start_date') as string
  const end_date = formData.get('end_date') as string

  const { data, error } = await supabase
    .from('collections')
    .insert({
      user_id: user.id,
      name,
      destination,
      trip_type,
      start_date: start_date || null,
      end_date: end_date || null,
    })
    .select('id')
    .single()

  if (error) {
    return { error: error.message }
  }

  redirect(`/collections/${data.id}`)
}

export async function updateCollection(id: string, formData: FormData) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const name = formData.get('name') as string
  const destination = formData.get('destination') as string
  const trip_type = formData.get('trip_type') as string
  const start_date = formData.get('start_date') as string
  const end_date = formData.get('end_date') as string

  const { error } = await supabase
    .from('collections')
    .update({
      name,
      destination,
      trip_type,
      start_date: start_date || null,
      end_date: end_date || null,
    })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/collections/${id}`)
  redirect(`/collections/${id}`)
}

export async function deleteCollection(id: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { error } = await supabase
    .from('collections')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/')
}
