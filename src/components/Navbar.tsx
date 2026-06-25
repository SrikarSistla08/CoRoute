'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { signOut } from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { useAuth } from '@/hooks/useAuth'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'

export default function Navbar() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [open, setOpen] = useState(false)

  const handleLogout = async () => {
    if (auth) await signOut(auth)
    router.push('/')
  }

  const navLinks = !loading && user ? (
    <>
      <Link href="/search" className="btn-ghost">Search</Link>
      <Link href="/feed" className="btn-ghost">Feed</Link>
      <Link href="/dashboard" className="btn-ghost">Dashboard</Link>
      <Link href="/post-trip" className="btn-primary !px-5 !py-2.5 !rounded-2xl text-sm">
        Post Trip
      </Link>
      <button onClick={handleLogout} className="btn-ghost">Log out</button>
    </>
  ) : !loading ? (
    <>
      <Link href="/search" className="btn-ghost">Search</Link>
      <Link href="/feed" className="btn-ghost">Feed</Link>
      <Link href="/login" className="btn-ghost">Log in</Link>
      <Link href="/signup" className="btn-primary !px-5 !py-2.5 !rounded-2xl text-sm">
        Sign up
      </Link>
    </>
  ) : null

  return (
    <header className="sticky top-0 z-50 border-b border-surface-200/60 bg-white/80 backdrop-blur-xl">
      <div className="page-container flex items-center justify-between py-4">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/images/logo.svg"
            alt="CoRoute"
            width={140}
            height={40}
            className="h-8 w-auto"
            priority
          />
          <span className="hidden text-xs text-slate-400 sm:inline">by TheValleyInc</span>
        </Link>

        <nav className="hidden items-center gap-1 sm:flex">
          {navLinks}
        </nav>

        <button
          onClick={() => setOpen(!open)}
          className="rounded-xl border border-surface-200 p-2 text-slate-600 sm:hidden"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-surface-200/60 bg-white px-4 pb-6 pt-4 sm:hidden">
          <div className="flex flex-col gap-2">
            <Link href="/search" className="btn-ghost w-full !justify-start" onClick={() => setOpen(false)}>Search</Link>
            <Link href="/feed" className="btn-ghost w-full !justify-start" onClick={() => setOpen(false)}>Feed</Link>
            {!loading && user ? (
              <>
                <Link href="/dashboard" className="btn-ghost w-full !justify-start" onClick={() => setOpen(false)}>Dashboard</Link>
                <Link href="/post-trip" className="btn-primary w-full" onClick={() => setOpen(false)}>Post Trip</Link>
                <button onClick={() => { handleLogout(); setOpen(false) }} className="btn-ghost w-full !justify-start">Log out</button>
              </>
            ) : !loading ? (
              <>
                <Link href="/login" className="btn-ghost w-full !justify-start" onClick={() => setOpen(false)}>Log in</Link>
                <Link href="/signup" className="btn-primary w-full" onClick={() => setOpen(false)}>Sign up</Link>
              </>
            ) : null}
          </div>
        </div>
      )}
    </header>
  )
}
