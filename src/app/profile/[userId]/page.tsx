'use client'

import { useEffect, useState } from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'
import { UserProfile } from '@/types/user'
import { Review } from '@/types/review'
import { Shield, Star, Car, User, ArrowLeft } from 'lucide-react'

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
      <main className="page-container py-16">
        <p className="text-sm text-slate-400 animate-pulse">Loading profile…</p>
      </main>
    )
  }

  if (!profile) return notFound()

  const driverReviews = reviews.filter((r) => r.reviewType === 'passenger_to_driver')
  const passengerReviews = reviews.filter((r) => r.reviewType === 'driver_to_passenger')

  return (
    <main className="page-container py-8 sm:py-12">
      <Link href="/search" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-700 mb-6">
        <ArrowLeft size={16} />
        Back to search
      </Link>

      <div className="space-y-6">
        <section className="card p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-brand-100 text-3xl font-bold text-brand-700">
              {profile.displayName?.[0] ?? '?'}
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold text-slate-900">{profile.displayName}</h1>
                {profile.idVerified && (
                  <span className="badge bg-emerald-50 text-emerald-700">
                    <Shield size={14} />
                    ID Verified
                  </span>
                )}
              </div>
              {profile.bio && <p className="mt-2 text-slate-600 leading-relaxed">{profile.bio}</p>}
              {(profile.university || profile.employer) && (
                <p className="mt-1 text-sm text-slate-500">
                  {[profile.university, profile.employer].filter(Boolean).join(' · ')}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat icon={Car} label="Trips as driver" value={profile.totalTripsAsDriver} />
            <Stat icon={User} label="Rides as passenger" value={profile.totalTripsAsPassenger} />
            {profile.ratingCountAsDriver > 0 && (
              <Stat icon={Star} label={`Driver rating (${profile.ratingCountAsDriver})`} value={`${profile.averageDriverRating.toFixed(1)}`} />
            )}
            {profile.ratingCountAsPassenger > 0 && (
              <Stat icon={Star} label={`Passenger rating (${profile.ratingCountAsPassenger})`} value={`${profile.averagePassengerRating.toFixed(1)}`} />
            )}
          </div>
        </section>

        {driverReviews.length > 0 && (
          <section className="card p-6">
            <h2 className="font-bold text-slate-900">Reviews as driver</h2>
            <div className="mt-4 space-y-3">
              {driverReviews.map((r) => (
                <ReviewCard key={r.id} review={r} reviewerName={reviewerNames[r.reviewerId]} />
              ))}
            </div>
          </section>
        )}

        {passengerReviews.length > 0 && (
          <section className="card p-6">
            <h2 className="font-bold text-slate-900">Reviews as passenger</h2>
            <div className="mt-4 space-y-3">
              {passengerReviews.map((r) => (
                <ReviewCard key={r.id} review={r} reviewerName={reviewerNames[r.reviewerId]} />
              ))}
            </div>
          </section>
        )}

        <div className="text-center">
          <Link href="/search" className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-500">
            Search rides →
          </Link>
        </div>
      </div>
    </main>
  )
}

function Stat({ icon: Icon, label, value }: { icon: any; label: string; value: string | number }) {
  return (
    <div className="rounded-2xl bg-surface-50 px-4 py-4">
      <div className="flex items-center gap-2">
        <Icon size={16} className="text-brand-600" />
        <span>
          <p className="text-2xl font-bold text-slate-900">{value}</p>
          <p className="text-xs text-slate-500">{label}</p>
        </span>
      </div>
    </div>
  )
}

function ReviewCard({ review, reviewerName }: { review: Review; reviewerName?: string }) {
  return (
    <div className="rounded-2xl border border-surface-100 p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-800">{reviewerName ?? 'Anonymous'}</p>
        <span className="inline-flex items-center gap-1 text-sm font-medium text-amber-600">
          <Star size={14} className="fill-amber-400 text-amber-400" />
          {review.rating.toFixed(1)}
        </span>
      </div>
      {review.reviewText && (
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">{review.reviewText}</p>
      )}
      <p className="mt-2 text-xs text-slate-400">
        {new Date(review.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
      </p>
    </div>
  )
}
