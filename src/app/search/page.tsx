'use client'

import { useState } from 'react'
import TripCard from '@/components/TripCard'
import { useTrips } from '@/hooks/useTrips'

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
    <main className="mx-auto max-w-6xl px-6 py-16 sm:px-8 lg:px-12">
      <div className="space-y-6">
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-semibold text-slate-900">Search trips</h1>
          <p className="mt-2 text-slate-600">Find available rides for your route.</p>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <label className="block text-sm font-medium text-slate-700">
              From
              <select
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="">Any city</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium text-slate-700">
              To
              <select
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="">Any city</option>
                {CITIES.filter((c) => c !== origin).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Date
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </label>
          </div>
        </section>

        <section>
          {loading && <p className="text-sm text-slate-500">Loading trips…</p>}
          {!loading && sorted.length === 0 && (
            <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
              <p className="text-slate-600">No trips found for this route.</p>
              <p className="mt-1 text-sm text-slate-500">Try a different date or corridor.</p>
            </div>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            {sorted.map((trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
