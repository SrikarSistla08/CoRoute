"use client"

import { useState } from 'react'
import Image from 'next/image'
import TripCard from '@/components/TripCard'
import { useTrips } from '@/hooks/useTrips'
import { Search, MapPin, Calendar, SlidersHorizontal } from 'lucide-react'

const SAMPLE_IMAGES = ['/1.jpeg', '/2.JPG', '/3.JPG', '/4.JPG']

const sampleTrips = [
  {
    id: 'sample-1',
    driverId: 'sample-driver',
    originCity: 'Nashville',
    originState: 'TN',
    destinationCity: 'Birmingham',
    destinationState: 'AL',
    meetingPointName: 'Downtown Parking Lot',
    meetingPointAddress: '123 Main St, Nashville, TN',
    meetingPointCoords: { lat: 36.1627, lng: -86.7816 },
    departureTime: Date.now() + 1000 * 60 * 60 * 24,
    estimatedArrivalTime: Date.now() + 1000 * 60 * 60 * 26,
    dayOfWeek: new Date(Date.now() + 1000 * 60 * 60 * 24).toLocaleDateString('en-US', { weekday: 'short' }),
    frequency: 'once',
    seatsAvailable: 4,
    seatsBooked: 1,
    pricePerSeat: 19,
    description: 'Comfortable ride, friendly driver',
    allowPets: true,
    allowLargeLuggage: true,
    carMake: 'Toyota',
    carColor: 'Blue',
    carPlate: 'SAMP123',
    status: 'open',
    cancellationReason: null,
    cancelledAt: null,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    publishedAt: Date.now(),
    imageUrl: SAMPLE_IMAGES[0]
  },
  {
    id: 'sample-2',
    driverId: 'sample-driver-2',
    originCity: 'Memphis',
    originState: 'TN',
    destinationCity: 'Chattanooga',
    destinationState: 'TN',
    meetingPointName: 'Mall Entrance',
    meetingPointAddress: '456 Market Ave, Memphis, TN',
    meetingPointCoords: { lat: 35.1495, lng: -90.049 },
    departureTime: Date.now() + 1000 * 60 * 60 * 48,
    estimatedArrivalTime: Date.now() + 1000 * 60 * 60 * 52,
    dayOfWeek: new Date(Date.now() + 1000 * 60 * 60 * 48).toLocaleDateString('en-US', { weekday: 'short' }),
    frequency: 'once',
    seatsAvailable: 3,
    seatsBooked: 0,
    pricePerSeat: 25,
    description: 'Roadtrip vibes',
    allowPets: false,
    allowLargeLuggage: true,
    carMake: 'Honda',
    carColor: 'Red',
    carPlate: 'SAMP456',
    status: 'open',
    cancellationReason: null,
    cancelledAt: null,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    publishedAt: Date.now(),
    imageUrl: SAMPLE_IMAGES[1]
  },
  {
    id: 'sample-3',
    driverId: 'sample-driver-3',
    originCity: 'Knoxville',
    originState: 'TN',
    destinationCity: 'Huntsville',
    destinationState: 'AL',
    meetingPointName: 'Station Square',
    meetingPointAddress: '789 Station Rd, Knoxville, TN',
    meetingPointCoords: { lat: 35.9606, lng: -83.9207 },
    departureTime: Date.now() + 1000 * 60 * 60 * 72,
    estimatedArrivalTime: Date.now() + 1000 * 60 * 60 * 76,
    dayOfWeek: new Date(Date.now() + 1000 * 60 * 60 * 72).toLocaleDateString('en-US', { weekday: 'short' }),
    frequency: 'once',
    seatsAvailable: 2,
    seatsBooked: 1,
    pricePerSeat: 29,
    description: 'Quick direct ride',
    allowPets: false,
    allowLargeLuggage: false,
    carMake: 'Ford',
    carColor: 'White',
    carPlate: 'SAMP789',
    status: 'open',
    cancellationReason: null,
    cancelledAt: null,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    publishedAt: Date.now(),
    imageUrl: SAMPLE_IMAGES[3]
  }
]
const CITIES = ['Nashville', 'Birmingham', 'Memphis', 'Huntsville', 'Chattanooga', 'Knoxville']

export default function SearchPage() {
  const [origin, setOrigin] = useState('Nashville')
  const [destination, setDestination] = useState('Birmingham')
  const [dateFilter, setDateFilter] = useState('')

  const { trips, loading } = useTrips(origin || undefined, destination || undefined)

  const filtered = dateFilter
    ? trips.filter((t) => {
        const tripDate = new Date(t.departureTime).toISOString().slice(0, 10)
        return tripDate === dateFilter
      })
    : trips

  const sorted = [...filtered].sort((a, b) => a.departureTime - b.departureTime)

  return (
    <main className="page-container py-8 sm:py-12">
      <div className="space-y-6">
        <section className="card p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <Search size={20} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Search trips</h1>
              <p className="text-sm text-slate-500">Find available rides for your route.</p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-4">
            <div className="sm:col-span-1">
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 uppercase tracking-wider">From</label>
              <div className="relative">
                <MapPin size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <select
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  className="input-field !pl-10 appearance-none bg-white"
                >
                  <option value="">Any city</option>
                  {CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="sm:col-span-1">
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 uppercase tracking-wider">To</label>
              <div className="relative">
                <MapPin size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <select
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="input-field !pl-10 appearance-none bg-white"
                >
                  <option value="">Any city</option>
                  {CITIES.filter((c) => c !== origin).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="sm:col-span-1">
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 uppercase tracking-wider">Date</label>
              <div className="relative">
                <Calendar size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="input-field !pl-10"
                />
              </div>
            </div>

            <div className="sm:col-span-1 flex items-end">
              <button
                onClick={() => { setOrigin('Nashville'); setDestination('Birmingham'); setDateFilter('') }}
                className="btn-secondary w-full gap-2"
              >
                <SlidersHorizontal size={16} />
                Reset
              </button>
            </div>
          </div>
        </section>

        <section>
          {loading && (
            <div className="flex items-center justify-center py-16">
              <p className="text-sm text-slate-400 animate-pulse">Searching trips…</p>
            </div>
          )}
          {!loading && sorted.length === 0 && (
            <div className="space-y-6">
              <div className="card p-10 text-center">
                <Search size={36} className="mx-auto text-surface-300" />
                <p className="mt-4 font-medium text-slate-600">No trips found</p>
                <p className="mt-1 text-sm text-slate-500">Try a different route or date. Here are some sample rides:</p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {SAMPLE_IMAGES.map((src) => (
                  <div key={src} className="h-28 overflow-hidden rounded-2xl sm:h-36">
                    <Image src={src} alt="Sample" width={400} height={200} className="h-full w-full object-cover" />
                  </div>
                ))}
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                {sampleTrips.map((trip) => (
                  <TripCard key={trip.id} trip={trip as any} />
                ))}
              </div>
            </div>
          )}
          {!loading && sorted.length > 0 && (
            <>
              <p className="mb-4 text-sm text-slate-500">{sorted.length} trip{sorted.length !== 1 ? 's' : ''} found</p>
              <div className="grid gap-5 md:grid-cols-2">
                {sorted.map((trip) => (
                  <TripCard key={trip.id} trip={trip} />
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  )
}
