import Link from 'next/link'
import { Trip } from '@/types/trip'

interface TripCardProps {
  trip: Trip
}

export default function TripCard({ trip }: TripCardProps) {
  const seatsLeft = trip.seatsAvailable - trip.seatsBooked
  const departureStr = new Date(trip.departureTime).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })

  return (
    <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-indigo-500">{trip.dayOfWeek}</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-900">
            {trip.originCity} → {trip.destinationCity}
          </h2>
          <p className="mt-1 text-sm text-slate-500">{departureStr}</p>
          <p className="mt-0.5 text-sm text-slate-500">{trip.meetingPointName}</p>
        </div>
        <div className="shrink-0 rounded-2xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">
          ${trip.pricePerSeat}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
        <div className="flex gap-3">
          <span>{seatsLeft} seat{seatsLeft !== 1 ? 's' : ''} left</span>
          {trip.allowPets && <span>🐾 Pets OK</span>}
          {trip.allowLargeLuggage && <span>🧳 Luggage OK</span>}
        </div>
        <Link
          href={`/trips/${trip.id}`}
          className="rounded-2xl bg-indigo-600 px-4 py-2 text-white transition hover:bg-indigo-500"
        >
          View trip
        </Link>
      </div>
    </article>
  )
}
