'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { doc, getDoc, collection, query, where, getDocs, updateDoc } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'
import { useAuth } from '@/hooks/useAuth'
import { Trip } from '@/types/trip'
import { Booking } from '@/types/booking'
import { UserProfile } from '@/types/user'
import RatingModal from '@/components/RatingModal'

interface PageProps {
  params: { tripId: string }
}

export default function TripManagePage({ params }: PageProps) {
  const { tripId } = params
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [trip, setTrip] = useState<Trip | null>(null)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [passengers, setPassengers] = useState<Record<string, UserProfile>>({})
  const [loading, setLoading] = useState(true)
  const [ratingTarget, setRatingTarget] = useState<{ bookingId: string; passengerId: string; passengerName: string } | null>(null)

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login')
  }, [authLoading, user, router])

  useEffect(() => {
    if (!user || !firestore) return
    async function load() {
      const tripSnap = await getDoc(doc(firestore!, 'trips', tripId))
      if (!tripSnap.exists()) { setLoading(false); return }
      const tripData = { id: tripSnap.id, ...tripSnap.data() } as Trip
      if (tripData.driverId !== user!.uid) { router.replace('/my-trips'); return }
      setTrip(tripData)

      const q = query(collection(firestore!, 'bookings'), where('tripId', '==', tripId))
      const snap = await getDocs(q)
      const bkgs = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Booking))
      setBookings(bkgs)

      const profileMap: Record<string, UserProfile> = {}
      await Promise.all(
        bkgs.map(async (b) => {
          const pSnap = await getDoc(doc(firestore!, 'users', b.passengerId))
          if (pSnap.exists()) profileMap[b.passengerId] = pSnap.data() as UserProfile
        })
      )
      setPassengers(profileMap)
      setLoading(false)
    }
    load().catch(() => setLoading(false))
  }, [user, tripId, router])

  const markComplete = async () => {
    if (!firestore || !trip) return
    await updateDoc(doc(firestore, 'trips', tripId), { status: 'completed', updatedAt: Date.now() })
    await Promise.all(
      bookings
        .filter((b) => b.bookingStatus === 'confirmed')
        .map((b) => updateDoc(doc(firestore!, 'bookings', b.id), { bookingStatus: 'completed', completedAt: Date.now(), updatedAt: Date.now() }))
    )
    setTrip((prev) => prev ? { ...prev, status: 'completed' } : prev)
  }

  if (loading || authLoading) {
    return <main className="mx-auto max-w-5xl px-6 py-16"><p className="text-sm text-slate-500">Loading…</p></main>
  }
  if (!trip) return <main className="mx-auto max-w-5xl px-6 py-16"><p>Trip not found.</p></main>

  const confirmed = bookings.filter((b) => b.bookingStatus === 'confirmed' || b.bookingStatus === 'completed')

  return (
    <main className="mx-auto max-w-5xl px-6 py-16 sm:px-8 lg:px-12">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Link href="/my-trips" className="text-sm text-indigo-600 hover:underline">
              ← My trips
            </Link>
            <h1 className="mt-2 text-2xl font-semibold text-slate-900">
              {trip.originCity} → {trip.destinationCity}
            </h1>
            <p className="text-sm text-slate-500">
              {new Date(trip.departureTime).toLocaleString('en-US', {
                weekday: 'long', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
              })}
            </p>
          </div>
          {trip.status === 'open' || trip.status === 'in_progress' ? (
            <button
              onClick={markComplete}
              className="rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
            >
              Mark as completed
            </button>
          ) : (
            <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-600 capitalize">
              {trip.status}
            </span>
          )}
        </div>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-slate-900">Passengers ({confirmed.length}/{trip.seatsAvailable})</h2>
          {confirmed.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No confirmed passengers yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {confirmed.map((b) => {
                const p = passengers[b.passengerId]
                return (
                  <div key={b.id} className="flex items-center justify-between rounded-2xl border border-slate-100 px-4 py-3">
                    <div>
                      <p className="font-medium text-slate-900">{p?.displayName ?? b.passengerId}</p>
                      <p className="text-xs text-slate-500 capitalize">
                        {b.bookingStatus} · ${b.totalAmount} · {b.seatsBooked} seat{b.seatsBooked > 1 ? 's' : ''}
                      </p>
                      {b.passengerEmergencyContact && (
                        <p className="text-xs text-slate-400">
                          Emergency: {b.passengerEmergencyContact.name} ({b.passengerEmergencyContact.phone})
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      {b.bookingStatus === 'completed' && !b.driverRatingOfPassenger && (
                        <button
                          onClick={() =>
                            setRatingTarget({
                              bookingId: b.id,
                              passengerId: b.passengerId,
                              passengerName: p?.displayName ?? 'Passenger'
                            })
                          }
                          className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500"
                        >
                          Rate
                        </button>
                      )}
                      <Link
                        href={`/profile/${b.passengerId}`}
                        className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-300"
                      >
                        Profile
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-slate-900">Pending requests</h2>
          <div className="mt-4 space-y-3">
            {bookings.filter((b) => b.bookingStatus === 'pending').length === 0 ? (
              <p className="text-sm text-slate-500">No pending requests.</p>
            ) : (
              bookings
                .filter((b) => b.bookingStatus === 'pending')
                .map((b) => {
                  const p = passengers[b.passengerId]
                  return (
                    <div key={b.id} className="flex items-center justify-between rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3">
                      <div>
                        <p className="font-medium text-slate-900">{p?.displayName ?? b.passengerId}</p>
                        <p className="text-xs text-slate-500">{b.seatsBooked} seat{b.seatsBooked > 1 ? 's' : ''} · ${b.totalAmount}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={async () => {
                            if (!firestore) return
                            await updateDoc(doc(firestore, 'bookings', b.id), {
                              bookingStatus: 'confirmed',
                              confirmedAt: Date.now(),
                              updatedAt: Date.now()
                            })
                            setBookings((prev) => prev.map((bk) => bk.id === b.id ? { ...bk, bookingStatus: 'confirmed' } : bk))
                          }}
                          className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={async () => {
                            if (!firestore) return
                            await updateDoc(doc(firestore, 'bookings', b.id), {
                              bookingStatus: 'cancelled',
                              cancelledAt: Date.now(),
                              updatedAt: Date.now()
                            })
                            setBookings((prev) => prev.map((bk) => bk.id === b.id ? { ...bk, bookingStatus: 'cancelled' } : bk))
                          }}
                          className="rounded-xl border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:border-red-300"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  )
                })
            )}
          </div>
        </section>
      </div>

      {ratingTarget && (
        <RatingModal
          bookingId={ratingTarget.bookingId}
          revieweeId={ratingTarget.passengerId}
          revieweeName={ratingTarget.passengerName}
          reviewType="driver_to_passenger"
          onClose={() => setRatingTarget(null)}
        />
      )}
    </main>
  )
}
