"use client"

import TripCard from './TripCard'
import { useTrips } from '@/hooks/useTrips'
import { isConfigured } from '@/lib/firebase'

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
    <div className="mx-auto max-w-6xl px-6 sm:px-8 lg:px-12">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">Recent trips</h2>
          <div className="text-sm text-slate-500">Quick feed of recently posted rides</div>
        </div>

        <div className="mt-6 space-y-4">
          {loading && <div className="text-sm text-slate-600">Loading latest trips…</div>}
          {!loading && show.length === 0 && <div className="text-sm text-slate-600">No trips yet — be the first to post one.</div>}

          <div className="grid gap-4 md:grid-cols-2 mt-2">
            {show.map((t: any) => (
              <TripCard key={t.id} trip={t} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
