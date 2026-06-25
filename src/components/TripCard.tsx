import Link from 'next/link'
import Image from 'next/image'
import { Trip } from '@/types/trip'
import { MapPin, Clock, Users, PawPrint, Briefcase, Flame, Zap } from 'lucide-react'

interface TripCardProps {
  trip: Trip
}

export default function TripCard({ trip }: TripCardProps) {
  const seatsLeft = trip.seatsAvailable - trip.seatsBooked
  const isLastSeat = seatsLeft === 1
  const isFilling = seatsLeft <= 2 && seatsLeft > 0
  const departureStr = new Date(trip.departureTime).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })

  return (
    <Link href={`/trips/${trip.id}`} className="card-hover block group relative">
      {/* Urgency badge */}
      {isLastSeat && (
        <div className="absolute top-3 right-3 z-10">
          <span className="inline-flex items-center gap-1 rounded-full bg-red-500 px-2.5 py-1 text-[10px] font-bold text-white shadow-lg shadow-red-500/30">
            <Flame size={11} />
            Last seat!
          </span>
        </div>
      )}
      {isFilling && !isLastSeat && (
        <div className="absolute top-3 right-3 z-10">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-1 text-[10px] font-bold text-white shadow-lg shadow-amber-500/30">
            <Zap size={11} />
            Selling fast
          </span>
        </div>
      )}

      {(trip as any).imageUrl && (
        <div className="relative -mx-[1px] -mt-[1px] overflow-hidden rounded-t-3xl">
          <Image
            src={(trip as any).imageUrl}
            alt={`${trip.originCity} to ${trip.destinationCity}`}
            width={900}
            height={220}
            className="h-40 w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-black/5 to-transparent" />
        </div>
      )}
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">
              {trip.dayOfWeek}
            </p>
            <h3 className="mt-1 text-lg font-bold text-slate-900 truncate group-hover:text-brand-600 transition-colors">
              {trip.originCity} <span className="text-slate-400 font-normal">→</span> {trip.destinationCity}
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Clock size={12} />
                {departureStr}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin size={12} />
                {trip.meetingPointName}
              </span>
            </div>
          </div>
          <div className="shrink-0 rounded-2xl bg-brand-50 px-4 py-2 text-center transition-transform duration-200 group-hover:scale-105">
            <p className="text-lg font-bold text-brand-700">${trip.pricePerSeat}</p>
            <p className="text-[10px] font-medium text-brand-500">per seat</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <span className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium ${
            isLastSeat ? 'bg-red-50 text-red-700' : isFilling ? 'bg-amber-50 text-amber-700' : 'bg-surface-100 text-slate-700'
          }`}>
            <Users size={13} />
            {isLastSeat ? '1 seat left!' : `${seatsLeft} left`}
          </span>
          {trip.allowPets && (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-surface-100 px-2.5 py-1.5 font-medium text-slate-700">
              <PawPrint size={13} />
              Pets
            </span>
          )}
          {trip.allowLargeLuggage && (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-surface-100 px-2.5 py-1.5 font-medium text-slate-700">
              <Briefcase size={13} />
              Luggage
            </span>
          )}
          {(trip.carMake || trip.carColor) && (
            <span className="text-slate-400">
              {trip.carColor} {trip.carMake}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
