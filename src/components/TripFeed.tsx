"use client"

import TripCard from './TripCard'
import { useTrips } from '@/hooks/useTrips'
import { isConfigured } from '@/lib/firebase'
import { Car } from 'lucide-react'

export default function TripFeed() {
  const { trips, loading } = useTrips()

  const sample = [
    {
      id: 'sample-1',
      driverId: 'seed_driver_1',
      originCity: 'Nashville',
      originState: 'TN',
      destinationCity: 'Birmingham',
      destinationState: 'AL',
      meetingPointName: 'Walmart Supercenter on 21st Ave N',
      meetingPointAddress: 'Nashville, TN 37203',
      meetingPointCoords: { lat: 36.1627, lng: -86.7816 },
      departureTime: Date.now() + 1000 * 60 * 60 * 24,
      estimatedArrivalTime: Date.now() + 1000 * 60 * 60 * 27,
      dayOfWeek: 'Friday',
      frequency: 'once',
      seatsAvailable: 3,
      seatsBooked: 0,
      pricePerSeat: 25,
      description: 'Sample seeded trip',
      allowPets: false,
      allowLargeLuggage: true,
      carMake: 'Honda CR-V',
      carColor: 'Silver',
      carPlate: 'SEED123',
      status: 'open',
      cancellationReason: null,
      cancelledAt: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      publishedAt: Date.now()
    }
  ]

  const show = trips && trips.length ? trips : !isConfigured ? sample : []

  return (
    <div>
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center gap-3 text-slate-400">
            <Car size={20} className="animate-pulse" />
            <span className="text-sm">Loading trips…</span>
          </div>
        </div>
      )}
      {!loading && show.length === 0 && (
        <div className="card p-12 text-center">
          <Car size={40} className="mx-auto text-surface-300" />
          <p className="mt-4 font-medium text-slate-600">No trips yet</p>
          <p className="mt-1 text-sm text-slate-500">Be the first to post one!</p>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {show.map((t: any) => (
          <TripCard key={t.id} trip={t} />
        ))}
      </div>
    </div>
  )
}
