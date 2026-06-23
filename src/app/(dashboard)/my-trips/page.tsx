'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { doc, updateDoc } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'
import { useAuth } from '@/hooks/useAuth'
import { useTrips } from '@/hooks/useTrips'
import { Trip } from '@/types/trip'

const STATUS_COLORS: Record<string, string> = {
  open: 'bg-emerald-50 text-emerald-700',
  full: 'bg-amber-50 text-amber-700',
  in_progress: 'bg-blue-50 text-blue-700',
  completed: 'bg-slate-100 text-slate-600',
  cancelled: 'bg-red-50 text-red-700'
}

export default function MyTripsPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const { trips, loading } = useTrips(undefined, undefined, user?.uid)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login')
  }, [authLoading, user, router])

  const updateStatus = async (tripId: string, status: Trip['status']) => {
    if (!firestore) return
    setActionLoading(tripId)
    try {
      await updateDoc(doc(firestore, 'trips', tripId), {
        status,
        updatedAt: Date.now()
      })
      router.refresh()
    } finally {
      setActionLoading(null)
    }
  }

  const sorted = [...trips].sort((a, b) => b.departureTime - a.departureTime)

  if (authLoading || !user) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-16">
        <p className="text-sm text-slate-500">Loading…</p>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-16 sm:px-8 lg:px-12">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-semibold text-slate-900">My trips</h1>
          <Link
            href="/post-trip"
            className="rounded-2xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            + Post trip
          </Link>
        </div>

        {loading && <p className="text-sm text-slate-500">Loading trips…</p>}
        {!loading && sorted.length === 0 && (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <p className="text-slate-600">You haven&apos;t posted any trips yet.</p>
            <Link
              href="/post-trip"
              className="mt-4 inline-block rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Post your first trip
            </Link>
          </div>
        )}

        <div className="space-y-4">
          {sorted.map((trip) => (
            <div
              key={trip.id}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="text-lg font-semibold text-slate-900">
                      {trip.originCity} → {trip.destinationCity}
                    </h2>
                    <span
                      className={`rounded-full px-3 py-0.5 text-xs font-semibold capitalize ${STATUS_COLORS[trip.status] ?? STATUS_COLORS.open}`}
                    >
                      {trip.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {new Date(trip.departureTime).toLocaleString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                    {' · '}
                    {trip.seatsAvailable - trip.seatsBooked} seats left · ${trip.pricePerSeat}/seat
                  </p>
                  <p className="mt-1 text-sm text-slate-500">{trip.meetingPointName}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/my-trips/${trip.id}`}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-300"
                  >
                    Manage
                  </Link>
                  {trip.status === 'in_progress' && (
                    <button
                      onClick={() => updateStatus(trip.id, 'completed')}
                      disabled={actionLoading === trip.id}
                      className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500 disabled:opacity-60"
                    >
                      Mark completed
                    </button>
                  )}
                  {trip.status === 'open' && (
                    <>
                      <button
                        onClick={() => updateStatus(trip.id, 'in_progress')}
                        disabled={actionLoading === trip.id}
                        className="rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-500 disabled:opacity-60"
                      >
                        Start trip
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Cancel this trip?')) updateStatus(trip.id, 'cancelled')
                        }}
                        disabled={actionLoading === trip.id}
                        className="rounded-xl border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:border-red-300 disabled:opacity-60"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
