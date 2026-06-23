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

const STATUS_COLORS: Record<string, string> = {
  confirmed: 'bg-emerald-50 text-emerald-700',
  pending: 'bg-amber-50 text-amber-700',
  completed: 'bg-slate-100 text-slate-600',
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
      <main className="mx-auto max-w-6xl px-6 py-16">
        <p className="text-sm text-slate-500">Loading…</p>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-16 sm:px-8 lg:px-12">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-semibold text-slate-900">My bookings</h1>
          <Link
            href="/search"
            className="rounded-2xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:border-slate-300"
          >
            Find a ride
          </Link>
        </div>

        {loading && <p className="text-sm text-slate-500">Loading bookings…</p>}
        {!loading && sorted.length === 0 && (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <p className="text-slate-600">You haven&apos;t booked any trips yet.</p>
            <Link
              href="/search"
              className="mt-4 inline-block rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Search trips
            </Link>
          </div>
        )}

        <div className="space-y-4">
          {sorted.map((booking) => {
            const trip = trips[booking.tripId]
            return (
              <div
                key={booking.id}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex items-center gap-3">
                      <h2 className="text-lg font-semibold text-slate-900">
                        {trip
                          ? `${trip.originCity} → ${trip.destinationCity}`
                          : `Booking #${booking.id.slice(-6)}`}
                      </h2>
                      <span
                        className={`rounded-full px-3 py-0.5 text-xs font-semibold capitalize ${STATUS_COLORS[booking.bookingStatus] ?? ''}`}
                      >
                        {booking.bookingStatus}
                      </span>
                    </div>
                    {trip && (
                      <p className="mt-1 text-sm text-slate-500">
                        {new Date(trip.departureTime).toLocaleString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                        {' · '}
                        {trip.meetingPointName}
                      </p>
                    )}
                    <p className="mt-1 text-sm text-slate-500">
                      {booking.seatsBooked} seat{booking.seatsBooked > 1 ? 's' : ''} · $
                      {booking.totalAmount} ·{' '}
                      <span className="capitalize">{booking.paymentStatus.replace('_', ' ')}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {trip && (
                      <Link
                        href={`/trips/${booking.tripId}`}
                        className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-300"
                      >
                        View trip
                      </Link>
                    )}
                    {booking.bookingStatus === 'completed' && !booking.passengerRatingOfDriver && (
                      <button
                        onClick={() =>
                          setRatingTarget({
                            bookingId: booking.id,
                            driverId: booking.driverId,
                            driverName: trip ? `Driver of ${trip.originCity}→${trip.destinationCity}` : 'Driver'
                          })
                        }
                        className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500"
                      >
                        Rate driver
                      </button>
                    )}
                    {(booking.bookingStatus === 'pending' || booking.bookingStatus === 'confirmed') && (
                      <button
                        onClick={() => cancelBooking(booking.id)}
                        className="rounded-xl border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:border-red-300"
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
