'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { useUser } from '@/hooks/useUser'
import { useTrips } from '@/hooks/useTrips'
import { useBookings } from '@/hooks/useBookings'

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const { profile } = useUser(user?.uid)
  const { trips } = useTrips(undefined, undefined, user?.uid)
  const { bookings } = useBookings(user?.uid)

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login')
  }, [authLoading, user, router])

  if (authLoading || !user) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-16">
        <p className="text-sm text-slate-500">Loading…</p>
      </main>
    )
  }

  const upcomingTrips = trips.filter((t) => t.departureTime > Date.now() && t.status === 'open')
  const upcomingBookings = bookings.filter((b) => b.bookingStatus !== 'cancelled' && b.bookingStatus !== 'completed')

  return (
    <main className="mx-auto max-w-6xl px-6 py-16 sm:px-8 lg:px-12">
      <div className="space-y-6">
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-slate-500">Welcome back</p>
              <h1 className="mt-1 text-3xl font-semibold text-slate-900">
                {profile?.displayName || user.displayName || 'Driver'}
              </h1>
            </div>
            {profile?.idVerified ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
                ✓ Verified
              </span>
            ) : (
              <Link
                href="/settings/verify-id"
                className="rounded-full bg-amber-50 px-4 py-2 text-sm font-medium text-amber-700 hover:bg-amber-100"
              >
                Verify your ID →
              </Link>
            )}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-4">
            <Stat label="Trips posted" value={profile?.totalTripsAsDriver ?? 0} />
            <Stat label="Rides taken" value={profile?.totalTripsAsPassenger ?? 0} />
            <Stat
              label="Driver rating"
              value={profile?.ratingCountAsDriver ? profile.averageDriverRating.toFixed(1) : '—'}
            />
            <Stat
              label="Passenger rating"
              value={profile?.ratingCountAsPassenger ? profile.averagePassengerRating.toFixed(1) : '—'}
            />
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">My trips</h2>
              <Link href="/my-trips" className="text-sm text-indigo-600 hover:underline">
                View all
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {upcomingTrips.length === 0 ? (
                <p className="text-sm text-slate-500">No upcoming trips.</p>
              ) : (
                upcomingTrips.slice(0, 3).map((trip) => (
                  <Link
                    key={trip.id}
                    href={`/trips/${trip.id}`}
                    className="flex items-center justify-between rounded-2xl border border-slate-100 px-4 py-3 transition hover:border-slate-200 hover:bg-slate-50"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {trip.originCity} → {trip.destinationCity}
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(trip.departureTime).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-slate-700">${trip.pricePerSeat}</span>
                  </Link>
                ))
              )}
            </div>
            <Link
              href="/post-trip"
              className="mt-4 flex w-full items-center justify-center rounded-2xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              + Post a trip
            </Link>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">My bookings</h2>
              <Link href="/my-bookings" className="text-sm text-indigo-600 hover:underline">
                View all
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {upcomingBookings.length === 0 ? (
                <p className="text-sm text-slate-500">No active bookings.</p>
              ) : (
                upcomingBookings.slice(0, 3).map((booking) => (
                  <div
                    key={booking.id}
                    className="flex items-center justify-between rounded-2xl border border-slate-100 px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">Booking #{booking.id.slice(-6)}</p>
                      <p className="text-xs text-slate-500 capitalize">{booking.bookingStatus}</p>
                    </div>
                    <span className="text-sm font-semibold text-slate-700">${booking.totalAmount}</span>
                  </div>
                ))
              )}
            </div>
            <Link
              href="/search"
              className="mt-4 flex w-full items-center justify-center rounded-2xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-300"
            >
              Search trips
            </Link>
          </section>
        </div>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Quick actions</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <Link
              href="/settings/emergency-contact"
              className="rounded-2xl border border-slate-100 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-slate-200 hover:bg-slate-50"
            >
              {profile?.emergencyContact ? '✓ Emergency contact' : '+ Add emergency contact'}
            </Link>
            <Link
              href={`/profile/${user.uid}`}
              className="rounded-2xl border border-slate-100 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-slate-200 hover:bg-slate-50"
            >
              View public profile
            </Link>
            <Link
              href="/settings"
              className="rounded-2xl border border-slate-100 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-slate-200 hover:bg-slate-50"
            >
              Account settings
            </Link>
          </div>
        </section>
      </div>
    </main>
  )
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl bg-slate-50 px-4 py-4">
      <p className="text-2xl font-semibold text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{label}</p>
    </div>
  )
}
