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
import { ArrowLeft, Users, Shield, Clock } from 'lucide-react'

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
    return <main className="page-container py-16"><p className="text-sm text-slate-400 animate-pulse">Loading…</p></main>
  }
  if (!trip) return <main className="page-container py-16"><p className="text-slate-500">Trip not found.</p></main>

  const confirmed = bookings.filter((b) => b.bookingStatus === 'confirmed' || b.bookingStatus === 'completed')
  const pending = bookings.filter((b) => b.bookingStatus === 'pending')

  return (
    <main className="page-container py-8 sm:py-12">
      <Link href="/my-trips" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-700 mb-6">
        <ArrowLeft size={16} />
        My trips
      </Link>

      <div className="card overflow-hidden">
        <div className="bg-gradient-to-r from-brand-700 to-brand-500 px-8 py-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">
                {trip.originCity} → {trip.destinationCity}
              </h1>
              <p className="mt-1 text-sm text-brand-200">
                {new Date(trip.departureTime).toLocaleString('en-US', {
                  weekday: 'long', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
                })}
              </p>
            </div>
            {trip.status === 'open' || trip.status === 'in_progress' ? (
              <button onClick={markComplete} className="btn-primary !bg-white !text-brand-700 hover:!bg-surface-50">
                Mark as completed
              </button>
            ) : (
              <span className="badge bg-white/20 text-white capitalize backdrop-blur-sm">{trip.status}</span>
            )}
          </div>
        </div>

        <div className="p-6 space-y-6">
          <section className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Users size={16} className="text-brand-600" />
              <h2 className="font-bold text-slate-900">Passengers ({confirmed.length}/{trip.seatsAvailable})</h2>
            </div>
            {confirmed.length === 0 ? (
              <p className="text-sm text-slate-500">No confirmed passengers yet.</p>
            ) : (
              <div className="space-y-3">
                {confirmed.map((b) => {
                  const p = passengers[b.passengerId]
                  return (
                    <div key={b.id} className="flex flex-col gap-3 rounded-2xl border border-surface-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900">{p?.displayName ?? b.passengerId}</p>
                        <p className="text-xs text-slate-500 capitalize">
                          {b.bookingStatus} · ${b.totalAmount} · {b.seatsBooked} seat{b.seatsBooked > 1 ? 's' : ''}
                        </p>
                        {b.passengerEmergencyContact && (
                          <p className="text-xs text-slate-400">
                            Emergency: {b.passengerEmergencyContact.name} ({b.passengerEmergencyContact.phone})
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 gap-2">
                        {b.bookingStatus === 'completed' && !b.driverRatingOfPassenger && (
                          <button
                            onClick={() => setRatingTarget({
                              bookingId: b.id,
                              passengerId: b.passengerId,
                              passengerName: p?.displayName ?? 'Passenger'
                            })}
                            className="btn-primary !px-4 !py-1.5 text-xs"
                          >
                            Rate
                          </button>
                        )}
                        <Link href={`/profile/${b.passengerId}`} className="btn-secondary !px-4 !py-1.5 text-xs">
                          Profile
                        </Link>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          <section className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Clock size={16} className="text-amber-600" />
              <h2 className="font-bold text-slate-900">Pending requests</h2>
            </div>
            {pending.length === 0 ? (
              <p className="text-sm text-slate-500">No pending requests.</p>
            ) : (
              <div className="space-y-3">
                {pending.map((b) => {
                  const p = passengers[b.passengerId]
                  return (
                    <div key={b.id} className="flex flex-col gap-3 rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-semibold text-slate-900">{p?.displayName ?? b.passengerId}</p>
                        <p className="text-xs text-slate-500">{b.seatsBooked} seat{b.seatsBooked > 1 ? 's' : ''} · ${b.totalAmount}</p>
                      </div>
                      <div className="flex shrink-0 gap-2">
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
                          className="btn-primary !px-4 !py-1.5 text-xs"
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
                          className="inline-flex items-center justify-center rounded-2xl border border-red-200 px-4 py-1.5 text-xs font-semibold text-red-600 transition hover:border-red-300"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </div>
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
