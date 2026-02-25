'use client'

import { useState } from 'react'
import { signIn, signUp } from '@/app/actions/auth'
import { Mail } from 'lucide-react'

export default function LoginForm({ urlError }: { urlError: string | null }) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(urlError)
  const [loading, setLoading] = useState(false)
  const [checkEmail, setCheckEmail] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    if (mode === 'signin') {
      const result = await signIn(email, password)
      if (result?.error) {
        setError(result.error)
        setLoading(false)
      }
    } else {
      const result = await signUp(email, password)
      if (result?.error) {
        setError(result.error)
        setLoading(false)
      } else if (result?.success === 'check_email') {
        setCheckEmail(true)
        setLoading(false)
      }
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-zinc-900 tracking-tight">Packly</h1>
          <p className="text-zinc-500 mt-1 text-sm">Your smart packing assistant</p>
        </div>

        {checkEmail ? (
          /* Check-your-email screen */
          <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 p-8 text-center">
            <div className="flex items-center justify-center w-12 h-12 bg-zinc-100 rounded-full mx-auto mb-4">
              <Mail size={22} className="text-zinc-600" />
            </div>
            <h2 className="text-lg font-semibold text-zinc-900 mb-2">Check your email</h2>
            <p className="text-sm text-zinc-500 mb-1">
              We sent a confirmation link to
            </p>
            <p className="text-sm font-medium text-zinc-800 mb-6">{email}</p>
            <p className="text-xs text-zinc-400">
              Click the link in the email to activate your account. You can close this tab.
            </p>
          </div>
        ) : (
          /* Auth card */
          <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 p-8">
            {/* Toggle */}
            <div className="flex bg-zinc-100 rounded-lg p-1 mb-6">
              <button
                type="button"
                onClick={() => { setMode('signin'); setError(null) }}
                className={`flex-1 text-sm font-medium py-2 rounded-md transition-all ${
                  mode === 'signin'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-700'
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => { setMode('signup'); setError(null) }}
                className={`flex-1 text-sm font-medium py-2 rounded-md transition-all ${
                  mode === 'signup'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-700'
                }`}
              >
                Create account
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-zinc-700 mb-1.5">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full px-3 py-2.5 rounded-lg border border-zinc-200 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent transition"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-zinc-700 mb-1.5">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  className="w-full px-3 py-2.5 rounded-lg border border-zinc-200 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent transition"
                />
              </div>

              {error && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-zinc-900 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-zinc-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading
                  ? (mode === 'signin' ? 'Signing in...' : 'Creating account...')
                  : (mode === 'signin' ? 'Sign in' : 'Create account')
                }
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
