import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)

  const error = searchParams.get('error')
  if (error) {
    const desc = searchParams.get('error_description') ?? 'Something went wrong'
    return NextResponse.redirect(
      `${origin}/login?error_description=${encodeURIComponent(desc)}`
    )
  }

  const code = searchParams.get('code')
  if (code) {
    const supabase = await createClient()
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)
    if (!exchangeError) {
      return NextResponse.redirect(`${origin}/`)
    }
  }

  return NextResponse.redirect(
    `${origin}/login?error_description=${encodeURIComponent('Could not confirm your email. Try signing in again.')}`
  )
}
