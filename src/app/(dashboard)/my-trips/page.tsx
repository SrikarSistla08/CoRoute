'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { doc, updateDoc } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'
import { useAuth } from '@/hooks/useAuth'
import { useTrips } from '@/hooks/useTrips'
import { Trip } from '@/types/trip'
import { Car, Plus, ArrowRight } from 'lucide-react'

const STATUS_COLORS: Record<string, string> = {
  open: 'bg-emerald-50 text-emerald-700',
  full: 'bg-amber-50 text-amber-700',
  in_progress: 'bg-blue-50 text-blue-700',
  completed: 'bg-slate-100 text-slate-500',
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
      <main className="page-container py-16">
        <div className="flex items-center justify-center py-20">
          <Car size={20} className="animate-pulse text-slate-300" />
        </div>
      </main>
    )
  }

  return (
    <main className="page-container py-8 sm:py-12">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">My trips</h1>
            <p className="text-sm text-slate-500">Manage your posted rides.</p>
          </div>
          <Link href="/post-trip" className="btn-primary gap-2">
            <Plus size={16} />
            Post trip
          </Link>
        </div>

        {loading && <div className="flex items-center justify-center py-16"><p className="text-sm text-slate-400 animate-pulse">Loading trips…</p></div>}
        {!loading && sorted.length === 0 && (
          <div className="card p-12 text-center">
            <Car size={40} className="mx-auto text-surface-300" />
            <p className="mt-4 font-medium text-slate-600">No trips posted yet</p>
            <p className="mt-1 text-sm text-slate-500">Your posted trips will appear here.</p>
            <Link href="/post-trip" className="btn-primary mt-6 gap-2">
              <Plus size={16} />
              Post your first trip
            </Link>
          </div>
        )}

        <div className="space-y-4">
          {sorted.map((trip) => (
            <div key={trip.id} className="card p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-lg font-bold text-slate-900">
                      {trip.originCity} → {trip.destinationCity}
                    </h2>
                    <span className={`badge ${STATUS_COLORS[trip.status] ?? ''}`}>
                      {trip.status}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-500">
                    {new Date(trip.departureTime).toLocaleString('en-US', {
                      weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                    {' · '}
                    {trip.seatsAvailable - trip.seatsBooked} seats left · ${trip.pricePerSeat}/seat
                  </p>
                  <p className="mt-0.5 text-sm text-slate-500">{trip.meetingPointName}</p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <Link
                    href={`/my-trips/${trip.id}`}
                    className="btn-secondary !px-4 !py-2 text-xs"
                  >
                    Manage
                  </Link>
                  {trip.status === 'in_progress' && (
                    <button
                      onClick={() => updateStatus(trip.id, 'completed')}
                      disabled={actionLoading === trip.id}
                      className="btn-primary !px-4 !py-2 text-xs"
                    >
                      Mark completed
                    </button>
                  )}
                  {trip.status === 'open' && (
                    <>
                      <button
                        onClick={() => updateStatus(trip.id, 'in_progress')}
                        disabled={actionLoading === trip.id}
                        className="btn-primary !px-4 !py-2 text-xs"
                      >
                        Start trip
                      </button>
                      <button
                        onClick={() => { if (confirm('Cancel this trip?')) updateStatus(trip.id, 'cancelled') }}
                        disabled={actionLoading === trip.id}
                        className="inline-flex items-center justify-center rounded-2xl border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 transition hover:border-red-300 disabled:opacity-50"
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
