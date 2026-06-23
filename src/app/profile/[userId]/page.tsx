'use client'

import { useEffect, useState } from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'
import { UserProfile } from '@/types/user'
import { Review } from '@/types/review'

interface ProfilePageProps {
  params: { userId: string }
}

export default function ProfilePage({ params }: ProfilePageProps) {
  const { userId } = params
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [reviewerNames, setReviewerNames] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!firestore || !userId) { setLoading(false); return }
    async function load() {
      const snap = await getDoc(doc(firestore!, 'users', userId))
      if (!snap.exists()) { setLoading(false); return }
      setProfile(snap.data() as UserProfile)

      const q = query(collection(firestore!, 'reviews'), where('revieweeId', '==', userId))
      const revSnap = await getDocs(q)
      const revs = revSnap.docs.map((d) => ({ id: d.id, ...d.data() } as Review))
      setReviews(revs)

      const names: Record<string, string> = {}
      await Promise.all(
        [...new Set(revs.map((r) => r.reviewerId))].map(async (rid) => {
          const rSnap = await getDoc(doc(firestore!, 'users', rid))
          if (rSnap.exists()) names[rid] = (rSnap.data() as UserProfile).displayName
        })
      )
      setReviewerNames(names)
      setLoading(false)
    }
    load().catch(() => setLoading(false))
  }, [userId])

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-16">
        <p className="text-sm text-slate-500">Loading profile…</p>
      </main>
    )
  }

  if (!profile) return notFound()

  const driverReviews = reviews.filter((r) => r.reviewType === 'passenger_to_driver')
  const passengerReviews = reviews.filter((r) => r.reviewType === 'driver_to_passenger')

  return (
    <main className="mx-auto max-w-5xl px-6 py-16 sm:px-8 lg:px-12">
      <div className="space-y-6">
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-3xl font-bold text-indigo-700">
              {profile.displayName?.[0] ?? '?'}
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-semibold text-slate-900">{profile.displayName}</h1>
                {profile.idVerified && (
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
                    ✓ ID Verified
                  </span>
                )}
              </div>
              {profile.bio && <p className="mt-2 text-slate-600">{profile.bio}</p>}
              {(profile.university || profile.employer) && (
                <p className="mt-1 text-sm text-slate-500">
                  {[profile.university, profile.employer].filter(Boolean).join(' · ')}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-4">
            <Stat label="Trips as driver" value={profile.totalTripsAsDriver} />
            <Stat label="Rides as passenger" value={profile.totalTripsAsPassenger} />
            {profile.ratingCountAsDriver > 0 && (
              <Stat
                label={`Driver rating (${profile.ratingCountAsDriver})`}
                value={`★ ${profile.averageDriverRating.toFixed(1)}`}
              />
            )}
            {profile.ratingCountAsPassenger > 0 && (
              <Stat
                label={`Passenger rating (${profile.ratingCountAsPassenger})`}
                value={`★ ${profile.averagePassengerRating.toFixed(1)}`}
              />
            )}
          </div>
        </section>

        {driverReviews.length > 0 && (
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-semibold text-slate-900">Reviews as driver</h2>
            <div className="mt-4 space-y-4">
              {driverReviews.map((r) => (
                <ReviewCard key={r.id} review={r} reviewerName={reviewerNames[r.reviewerId]} />
              ))}
            </div>
          </section>
        )}

        {passengerReviews.length > 0 && (
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-semibold text-slate-900">Reviews as passenger</h2>
            <div className="mt-4 space-y-4">
              {passengerReviews.map((r) => (
                <ReviewCard key={r.id} review={r} reviewerName={reviewerNames[r.reviewerId]} />
              ))}
            </div>
          </section>
        )}

        <div className="text-center">
          <Link href="/search" className="text-sm text-indigo-600 hover:underline">
            Search rides →
          </Link>
        </div>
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

function ReviewCard({ review, reviewerName }: { review: Review; reviewerName?: string }) {
  return (
    <div className="rounded-2xl border border-slate-100 p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-800">{reviewerName ?? 'Anonymous'}</p>
        <span className="text-sm text-amber-500">{'★'.repeat(Math.round(review.rating))} {review.rating.toFixed(1)}</span>
      </div>
      {review.reviewText && (
        <p className="mt-2 text-sm text-slate-600">{review.reviewText}</p>
      )}
      <p className="mt-1 text-xs text-slate-400">
        {new Date(review.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
      </p>
    </div>
  )
}
