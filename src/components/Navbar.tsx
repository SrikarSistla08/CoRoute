'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signOut } from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { useAuth } from '@/hooks/useAuth'

export default function Navbar() {
  const { user, loading } = useAuth()
  const router = useRouter()

  const handleLogout = async () => {
    if (auth) await signOut(auth)
    router.push('/')
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 sm:px-8 lg:px-12">
        <Link href="/" className="text-lg font-semibold text-slate-900">
          CoRoute
        </Link>
        <nav className="flex items-center gap-4 text-sm text-slate-700">
          <Link href="/search" className="transition hover:text-slate-900">
            Search
          </Link>
          {!loading && user ? (
            <>
              <Link href="/dashboard" className="transition hover:text-slate-900">
                Dashboard
              </Link>
              <Link
                href="/post-trip"
                className="rounded-full bg-slate-900 px-4 py-2 text-white transition hover:bg-slate-800"
              >
                Post Trip
              </Link>
              <button
                onClick={handleLogout}
                className="text-slate-500 transition hover:text-slate-900"
              >
                Log out
              </button>
            </>
          ) : !loading ? (
            <>
              <Link href="/login" className="transition hover:text-slate-900">
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-slate-900 px-4 py-2 text-white transition hover:bg-slate-800"
              >
                Sign up
              </Link>
            </>
          ) : null}
        </nav>
      </div>
    </header>
  )
}
