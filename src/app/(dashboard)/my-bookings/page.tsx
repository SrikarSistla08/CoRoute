'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { doc, getDoc, updateDoc } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'
import { useAuth } from '@/hooks/useAuth'
import { useBookings } from '@/hooks/useBookings'
import { Trip } from '@/types/trip'
import RatingModal from '@/components/RatingModal'
import { Car, Search, ArrowRight } from 'lucide-react'

const STATUS_COLORS: Record<string, string> = {
  confirmed: 'bg-emerald-50 text-emerald-700',
  pending: 'bg-amber-50 text-amber-700',
  completed: 'bg-slate-100 text-slate-500',
  cancelled: 'bg-red-50 text-red-700'
}

export default function MyBookingsPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const { bookings, loading } = useBookings(user?.uid)
  const [trips, setTrips] = useState<Record<string, Trip>>({})
  const [ratingTarget, setRatingTarget] = useState<{ bookingId: string; driverId: string; driverName: string } | null>(null)

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login')
  }, [authLoading, user, router])

  useEffect(() => {
    if (!firestore || bookings.length === 0) return
    async function loadTrips() {
      const unique = [...new Set(bookings.map((b) => b.tripId))]
      const results: Record<string, Trip> = {}
      await Promise.all(
        unique.map(async (tid) => {
          const snap = await getDoc(doc(firestore!, 'trips', tid))
          if (snap.exists()) results[tid] = { id: snap.id, ...snap.data() } as Trip
        })
      )
      setTrips(results)
    }
    loadTrips()
  }, [bookings])

  const cancelBooking = async (bookingId: string) => {
    if (!firestore || !confirm('Cancel this booking?')) return
    await updateDoc(doc(firestore, 'bookings', bookingId), {
      bookingStatus: 'cancelled',
      cancelledAt: Date.now(),
      updatedAt: Date.now()
    })
    router.refresh()
  }

  const sorted = [...bookings].sort((a, b) => b.createdAt - a.createdAt)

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
            <h1 className="text-2xl font-bold text-slate-900">My bookings</h1>
            <p className="text-sm text-slate-500">Your upcoming and past rides.</p>
          </div>
          <Link href="/search" className="btn-secondary gap-2">
            <Search size={16} />
            Find a ride
          </Link>
        </div>

        {loading && <div className="flex items-center justify-center py-16"><p className="text-sm text-slate-400 animate-pulse">Loading bookings…</p></div>}
        {!loading && sorted.length === 0 && (
          <div className="card p-12 text-center">
            <Car size={40} className="mx-auto text-surface-300" />
            <p className="mt-4 font-medium text-slate-600">No bookings yet</p>
            <p className="mt-1 text-sm text-slate-500">Book a ride to see it here.</p>
            <Link href="/search" className="btn-primary mt-6 gap-2">
              <Search size={16} />
              Search trips
            </Link>
          </div>
        )}

        <div className="space-y-4">
          {sorted.map((booking) => {
            const trip = trips[booking.tripId]
            const canRate = booking.bookingStatus === 'completed' && !booking.passengerRatingOfDriver
            const canCancel = booking.bookingStatus === 'pending' || booking.bookingStatus === 'confirmed'
            return (
              <div key={booking.id} className="card p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-lg font-bold text-slate-900">
                        {trip
                          ? `${trip.originCity} → ${trip.destinationCity}`
                          : `Booking #${booking.id.slice(-6)}`}
                      </h2>
                      <span className={`badge ${STATUS_COLORS[booking.bookingStatus] ?? ''}`}>
                        {booking.bookingStatus}
                      </span>
                    </div>
                    {trip && (
                      <p className="mt-1.5 text-sm text-slate-500">
                        {new Date(trip.departureTime).toLocaleString('en-US', {
                          weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                        })}
                        {' · '}
                        {trip.meetingPointName}
                      </p>
                    )}
                    <p className="mt-0.5 text-sm text-slate-500">
                      {booking.seatsBooked} seat{booking.seatsBooked > 1 ? 's' : ''} · $
                      {booking.totalAmount} ·{' '}
                      <span className="capitalize">{booking.paymentStatus.replace('_', ' ')}</span>
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    {trip && (
                      <Link href={`/trips/${booking.tripId}`} className="btn-secondary !px-4 !py-2 text-xs">
                        View trip
                      </Link>
                    )}
                    {canRate && (
                      <button
                        onClick={() => setRatingTarget({
                          bookingId: booking.id,
                          driverId: booking.driverId,
                          driverName: trip ? `Driver of ${trip.originCity}→${trip.destinationCity}` : 'Driver'
                        })}
                        className="btn-primary !px-4 !py-2 text-xs"
                      >
                        Rate driver
                      </button>
                    )}
                    {canCancel && (
                      <button
                        onClick={() => cancelBooking(booking.id)}
                        className="inline-flex items-center justify-center rounded-2xl border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 transition hover:border-red-300"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {ratingTarget && (
        <RatingModal
          bookingId={ratingTarget.bookingId}
          revieweeId={ratingTarget.driverId}
          revieweeName={ratingTarget.driverName}
          reviewType="passenger_to_driver"
          onClose={() => setRatingTarget(null)}
        />
      )}
    </main>
  )
}
