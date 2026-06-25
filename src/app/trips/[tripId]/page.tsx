'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { doc, getDoc } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'
import { Trip } from '@/types/trip'
import { UserProfile } from '@/types/user'
import BookingSection from '@/components/BookingSection'
import { MapPin, Clock, Users, Calendar, Car, Shield, ArrowLeft } from 'lucide-react'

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
      <main className="page-container py-16">
        <p className="text-sm text-slate-400 animate-pulse">Loading trip…</p>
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

  return (
    <main className="page-container py-8 sm:py-12">
      <Link href="/search" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-700 mb-6">
        <ArrowLeft size={16} />
        Back to search
      </Link>

      <div className="card p-0 overflow-hidden">
        <div className="bg-gradient-to-r from-brand-700 to-brand-500 px-8 py-8 sm:px-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-brand-200 uppercase tracking-widest">{trip.dayOfWeek}</p>
              <h1 className="mt-1 text-3xl font-bold text-white sm:text-4xl">
                {trip.originCity} → {trip.destinationCity}
              </h1>
            </div>
            <StatusBadge status={trip.status} />
          </div>
        </div>

        <div className="p-6 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
            <div className="space-y-6">
              <div className="card p-6">
                <h2 className="font-bold text-slate-900">Trip details</h2>
                <div className="mt-5 space-y-4">
                  <DetailRow icon={Calendar} label="Departure" value={departureStr} />
                  <DetailRow icon={MapPin} label="Meeting point" value={`${trip.meetingPointName}, ${trip.meetingPointAddress}`} />
                  <DetailRow icon={Users} label="Seats" value={`${seatsLeft} of ${trip.seatsAvailable} available`} />
                  <DetailRow icon={Clock} label="Luggage" value={trip.allowLargeLuggage ? 'Large luggage OK' : 'Small bags only'} />
                  <DetailRow icon={Clock} label="Pets" value={trip.allowPets ? 'Pets welcome' : 'No pets'} />
                  {(trip.carMake || trip.carColor) && (
                    <DetailRow icon={Car} label="Car" value={[trip.carColor, trip.carMake].filter(Boolean).join(' ')} />
                  )}
                </div>
                {trip.description && (
                  <p className="mt-5 border-t border-surface-100 pt-5 text-sm leading-relaxed text-slate-600">{trip.description}</p>
                )}
              </div>

              {driver && (
                <div className="card p-6">
                  <h2 className="font-bold text-slate-900">Driver</h2>
                  <div className="mt-4 flex items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-xl font-bold text-brand-700">
                      {driver.displayName?.[0] ?? '?'}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-slate-900">{driver.displayName}</p>
                        {driver.idVerified && (
                          <span className="badge bg-emerald-50 text-emerald-700">
                            <Shield size={12} />
                            Verified
                          </span>
                        )}
                      </div>
                      {driver.ratingCountAsDriver > 0 && (
                        <p className="mt-0.5 text-sm text-slate-500">
                          ★ {driver.averageDriverRating.toFixed(1)} · {driver.ratingCountAsDriver} trip{driver.ratingCountAsDriver !== 1 ? 's' : ''}
                        </p>
                      )}
                      {driver.bio && <p className="mt-2 text-sm text-slate-600">{driver.bio}</p>}
                    </div>
                  </div>
                  <Link
                    href={`/profile/${driver.uid}`}
                    className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-500"
                  >
                    View full profile →
                  </Link>
                </div>
              )}
            </div>

            <div>
              <div className="card p-6 sticky top-24">
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Book this ride</p>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-slate-900">${trip.pricePerSeat}</span>
                  <span className="text-sm text-slate-500">per seat</span>
                </div>
                <div className="mt-6">
                  {trip.status === 'open' && seatsLeft > 0 ? (
                    <BookingSection
                      tripId={tripId}
                      pricePerSeat={trip.pricePerSeat}
                      driverId={trip.driverId}
                    />
                  ) : (
                    <div className="rounded-2xl bg-surface-100 px-4 py-4 text-center">
                      <p className="text-sm font-medium text-slate-600">
                        {trip.status === 'full' || seatsLeft === 0 ? 'Trip is full' : 'Not available'}
                      </p>
                    </div>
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

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    open: 'bg-emerald-400/20 text-emerald-100',
    full: 'bg-amber-400/20 text-amber-100',
    completed: 'bg-white/10 text-white/70',
    cancelled: 'bg-red-400/20 text-red-100',
    in_progress: 'bg-blue-400/20 text-blue-100'
  }
  return (
    <span className={`badge ${colors[status] ?? colors.open} backdrop-blur-sm`}>
      {status}
    </span>
  )
}

function DetailRow({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-surface-100 text-slate-500">
        <Icon size={16} />
      </div>
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="text-sm font-medium text-slate-800">{value}</p>
      </div>
    </div>
  )
}
