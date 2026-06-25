'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { sendEmailVerification } from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { useAuth } from '@/hooks/useAuth'
import { Mail, RefreshCw } from 'lucide-react'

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
    <main className="flex min-h-[calc(100vh-73px)] items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        <div className="card p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-brand-50 text-brand-600">
            <Mail size={32} />
          </div>
          <h1 className="mt-6 text-2xl font-bold text-slate-900">Check your email</h1>
          <p className="mt-3 text-sm text-slate-600 leading-relaxed">
            We sent a verification link to{' '}
            <span className="font-semibold text-slate-800">{user?.email}</span>.
            Click it to activate your account.
          </p>

          <div className="mt-8 space-y-3">
            <button
              onClick={handleRefresh}
              className="btn-primary w-full gap-2"
            >
              <RefreshCw size={16} />
              I&apos;ve verified — continue
            </button>
            <button
              onClick={handleResend}
              disabled={resent}
              className="btn-secondary w-full"
            >
              {resent ? 'Email resent!' : 'Resend verification email'}
            </button>
          </div>

          {error && (
            <p className="mt-4 text-sm text-red-500">{error}</p>
          )}
        </div>
      </div>
    </main>
  )
}
