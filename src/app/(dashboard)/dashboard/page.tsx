'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { useUser } from '@/hooks/useUser'
import { useTrips } from '@/hooks/useTrips'
import { useBookings } from '@/hooks/useBookings'
import { Car, Search, Settings, User, Shield, Plus, ArrowRight, Star } from 'lucide-react'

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
      <main className="page-container py-16">
        <div className="flex items-center justify-center py-20">
          <div className="flex items-center gap-3 text-slate-400">
            <Car size={20} className="animate-pulse" />
            <span className="text-sm">Loading…</span>
          </div>
        </div>
      </main>
    )
  }

  const upcomingTrips = trips.filter((t) => t.departureTime > Date.now() && t.status === 'open')
  const upcomingBookings = bookings.filter((b) => b.bookingStatus !== 'cancelled' && b.bookingStatus !== 'completed')

  return (
    <main className="page-container py-8 sm:py-12">
      <div className="space-y-6">
        <section className="card overflow-hidden p-0">
          <div className="bg-gradient-to-r from-brand-700 to-brand-500 px-8 py-8 sm:px-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-brand-100">Welcome back</p>
                <h1 className="mt-1 text-3xl font-bold text-white sm:text-4xl">
                  {profile?.displayName || user.displayName || 'Driver'}
                </h1>
              </div>
              {profile?.idVerified ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm">
                  <Shield size={16} />
                  Verified
                </span>
              ) : (
                <Link
                  href="/settings/verify-id"
                  className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/25"
                >
                  <Shield size={16} />
                  Verify your ID
                  <ArrowRight size={16} />
                </Link>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-px bg-surface-200/60 sm:grid-cols-4">
            <Stat icon={Car} label="Trips posted" value={profile?.totalTripsAsDriver ?? 0} />
            <Stat icon={User} label="Rides taken" value={profile?.totalTripsAsPassenger ?? 0} />
            <Stat
              icon={Star}
              label="Driver rating"
              value={profile?.ratingCountAsDriver ? profile.averageDriverRating.toFixed(1) : '—'}
            />
            <Stat
              icon={Star}
              label="Passenger rating"
              value={profile?.ratingCountAsPassenger ? profile.averagePassengerRating.toFixed(1) : '—'}
            />
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">My trips</h2>
              <Link href="/my-trips" className="text-sm font-medium text-brand-600 hover:text-brand-500">
                View all
              </Link>
            </div>
            <div className="mt-4 space-y-2">
              {upcomingTrips.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-400">No upcoming trips.</p>
              ) : (
                upcomingTrips.slice(0, 3).map((trip) => (
                  <Link
                    key={trip.id}
                    href={`/trips/${trip.id}`}
                    className="flex items-center justify-between rounded-2xl border border-surface-100 px-4 py-3 transition hover:border-surface-200 hover:bg-surface-50"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">
                        {trip.originCity} → {trip.destinationCity}
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(trip.departureTime).toLocaleDateString('en-US', {
                          weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-brand-700">${trip.pricePerSeat}</span>
                  </Link>
                ))
              )}
            </div>
            <Link href="/post-trip" className="btn-primary mt-4 w-full gap-2">
              <Plus size={16} />
              Post a trip
            </Link>
          </section>

          <section className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">My bookings</h2>
              <Link href="/my-bookings" className="text-sm font-medium text-brand-600 hover:text-brand-500">
                View all
              </Link>
            </div>
            <div className="mt-4 space-y-2">
              {upcomingBookings.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-400">No active bookings.</p>
              ) : (
                upcomingBookings.slice(0, 3).map((booking) => (
                  <div
                    key={booking.id}
                    className="flex items-center justify-between rounded-2xl border border-surface-100 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">Booking #{booking.id.slice(-6)}</p>
                      <p className="text-xs capitalize text-slate-500">{booking.bookingStatus}</p>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-slate-700">${booking.totalAmount}</span>
                  </div>
                ))
              )}
            </div>
            <Link href="/search" className="btn-secondary mt-4 w-full gap-2">
              <Search size={16} />
              Search trips
            </Link>
          </section>
        </div>

        <section className="card p-6">
          <h2 className="text-lg font-bold text-slate-900">Quick actions</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <QuickAction
              href="/settings/emergency-contact"
              label={profile?.emergencyContact ? '✓ Emergency contact set' : '+ Add emergency contact'}
            />
            <QuickAction
              href={`/profile/${user.uid}`}
              label="View public profile"
            />
            <QuickAction
              href="/settings"
              label="Account settings"
            />
          </div>
        </section>
      </div>
    </main>
  )
}

function Stat({ icon: Icon, label, value }: { icon: any; label: string; value: string | number }) {
  return (
    <div className="bg-white px-6 py-5">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <Icon size={18} />
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-900">{value}</p>
          <p className="text-xs text-slate-500">{label}</p>
        </div>
      </div>
    </div>
  )
}

function QuickAction({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-2xl border border-surface-100 px-4 py-3.5 text-sm font-medium text-slate-700 transition hover:border-surface-200 hover:bg-surface-50"
    >
      <div className="h-8 w-8 shrink-0 rounded-xl bg-surface-100 flex items-center justify-center">
        <Settings size={14} className="text-slate-500" />
      </div>
      {label}
    </Link>
  )
}
