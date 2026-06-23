'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { doc, getDoc } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'
import { Trip } from '@/types/trip'
import { UserProfile } from '@/types/user'
import BookingSection from '@/components/BookingSection'

interface TripDetailPageProps {
  params: { tripId: string }
}

export default function TripDetailPage({ params }: TripDetailPageProps) {
  const { tripId } = params
  const [trip, setTrip] = useState<Trip | null>(null)
  const [driver, setDriver] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!tripId || !firestore) {
      setLoading(false)
      return
    }
    async function load() {
      const tripSnap = await getDoc(doc(firestore!, 'trips', tripId))
      if (!tripSnap.exists()) {
        setLoading(false)
        return
      }
      const tripData = { id: tripSnap.id, ...tripSnap.data() } as Trip
      setTrip(tripData)

      const driverSnap = await getDoc(doc(firestore!, 'users', tripData.driverId))
      if (driverSnap.exists()) setDriver(driverSnap.data() as UserProfile)
      setLoading(false)
    }
    load().catch(() => setLoading(false))
  }, [tripId])

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-16">
        <p className="text-sm text-slate-500">Loading trip…</p>
      </main>
    )
  }

  if (!trip) return notFound()

  const departureStr = new Date(trip.departureTime).toLocaleString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })

  const seatsLeft = trip.seatsAvailable - trip.seatsBooked

  const statusColors: Record<string, string> = {
    open: 'bg-emerald-50 text-emerald-700',
    full: 'bg-amber-50 text-amber-700',
    completed: 'bg-slate-100 text-slate-600',
    cancelled: 'bg-red-50 text-red-700',
    in_progress: 'bg-blue-50 text-blue-700'
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-16 sm:px-8 lg:px-12">
      <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
        <div className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-widest text-slate-500">{trip.dayOfWeek}</p>
              <h1 className="mt-1 text-3xl font-semibold text-slate-900">
                {trip.originCity} → {trip.destinationCity}
              </h1>
            </div>
            <span
              className={`inline-flex rounded-full px-4 py-1.5 text-sm font-semibold capitalize ${statusColors[trip.status] ?? statusColors.open}`}
            >
              {trip.status}
            </span>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
            <div className="space-y-4">
              <div className="rounded-3xl border border-slate-100 p-6">
                <h2 className="font-semibold text-slate-900">Trip details</h2>
                <dl className="mt-4 space-y-2 text-sm">
                  <Row label="Departure" value={departureStr} />
                  <Row label="Meeting point" value={`${trip.meetingPointName}, ${trip.meetingPointAddress}`} />
                  <Row label="Seats available" value={`${seatsLeft} of ${trip.seatsAvailable}`} />
                  <Row label="Price per seat" value={`$${trip.pricePerSeat}`} />
                  <Row label="Luggage" value={trip.allowLargeLuggage ? 'Large luggage OK' : 'Small bags only'} />
                  <Row label="Pets" value={trip.allowPets ? 'Pets welcome' : 'No pets'} />
                  {(trip.carMake || trip.carColor) && (
                    <Row label="Car" value={[trip.carColor, trip.carMake].filter(Boolean).join(' ')} />
                  )}
                </dl>
                {trip.description && (
                  <p className="mt-4 text-sm leading-7 text-slate-600">{trip.description}</p>
                )}
              </div>

              {driver && (
                <div className="rounded-3xl border border-slate-100 p-6">
                  <h2 className="font-semibold text-slate-900">Driver</h2>
                  <div className="mt-4 flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-lg font-semibold text-indigo-700">
                      {driver.displayName?.[0] ?? '?'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-slate-900">{driver.displayName}</p>
                        {driver.idVerified && (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                            ✓ Verified
                          </span>
                        )}
                      </div>
                      {driver.ratingCountAsDriver > 0 && (
                        <p className="text-sm text-slate-500">
                          ★ {driver.averageDriverRating.toFixed(1)} · {driver.ratingCountAsDriver} trips
                        </p>
                      )}
                    </div>
                  </div>
                  {driver.bio && <p className="mt-3 text-sm text-slate-600">{driver.bio}</p>}
                  <Link
                    href={`/profile/${driver.uid}`}
                    className="mt-3 inline-block text-sm text-indigo-600 hover:underline"
                  >
                    View full profile →
                  </Link>
                </div>
              )}
            </div>

            <div>
              <div className="sticky top-24 rounded-3xl border border-slate-200 p-6 shadow-sm">
                <p className="text-xs uppercase tracking-widest text-slate-500">Book this ride</p>
                <p className="mt-3 text-3xl font-bold text-slate-900">${trip.pricePerSeat}</p>
                <p className="text-sm text-slate-500">per seat</p>
                <div className="mt-6">
                  {trip.status === 'open' && seatsLeft > 0 ? (
                    <BookingSection
                      tripId={tripId}
                      pricePerSeat={trip.pricePerSeat}
                      driverId={trip.driverId}
                    />
                  ) : (
                    <p className="rounded-2xl bg-slate-100 px-4 py-3 text-center text-sm font-medium text-slate-600">
                      {trip.status === 'full' || seatsLeft === 0 ? 'Trip is full' : 'Not available'}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-4">
      <dt className="w-32 shrink-0 text-slate-500">{label}</dt>
      <dd className="text-slate-800">{value}</dd>
    </div>
  )
}
