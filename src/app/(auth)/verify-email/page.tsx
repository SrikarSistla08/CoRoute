'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { sendEmailVerification } from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { useAuth } from '@/hooks/useAuth'

export default function VerifyEmailPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [resent, setResent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!loading && user?.emailVerified) {
      router.replace('/dashboard')
    }
  }, [user, loading, router])

  const handleResend = async () => {
    setError(null)
    try {
      if (auth?.currentUser) await sendEmailVerification(auth.currentUser)
      setResent(true)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to resend')
    }
  }

  const handleRefresh = async () => {
    if (auth?.currentUser) {
      await auth.currentUser.reload()
      if (auth.currentUser.emailVerified) router.replace('/dashboard')
    }
  }

  return (
    <main className="mx-auto max-w-md px-6 py-16 sm:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-3xl">
          ✉️
        </div>
        <h1 className="text-2xl font-semibold text-slate-900">Check your email</h1>
        <p className="mt-3 text-sm text-slate-600">
          We sent a verification link to{' '}
          <span className="font-medium text-slate-800">{user?.email}</span>. Click it to
          activate your account.
        </p>

        <div className="mt-8 space-y-3">
          <button
            onClick={handleRefresh}
            className="w-full rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            I've verified — continue
          </button>
          <button
            onClick={handleResend}
            disabled={resent}
            className="w-full rounded-2xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 disabled:opacity-60"
          >
            {resent ? 'Email resent!' : 'Resend verification email'}
          </button>
        </div>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      </div>
    </main>
  )
}
