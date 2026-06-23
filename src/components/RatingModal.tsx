'use client'

import { useState } from 'react'
import { addDoc, collection, doc, updateDoc, getDoc, increment } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'
import { useAuth } from '@/hooks/useAuth'
import { ReviewType } from '@/types/review'

interface Props {
  bookingId: string
  revieweeId: string
  revieweeName: string
  reviewType: ReviewType
  onClose: () => void
}

export default function RatingModal({ bookingId, revieweeId, revieweeName, reviewType, onClose }: Props) {
  const { user } = useAuth()
  const [rating, setRating] = useState(0)
  const [hovered, setHovered] = useState(0)
  const [reviewText, setReviewText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  const handleSubmit = async () => {
    if (!user || !firestore || rating === 0) return
    setSubmitting(true)
    try {
      await addDoc(collection(firestore, 'reviews'), {
        revieweeId,
        reviewerId: user.uid,
        bookingId,
        rating,
        reviewText,
        reviewType,
        createdAt: Date.now()
      })

      const isDriver = reviewType === 'passenger_to_driver'
      const ratingField = isDriver ? 'averageDriverRating' : 'averagePassengerRating'
      const countField = isDriver ? 'ratingCountAsDriver' : 'ratingCountAsPassenger'

      const userSnap = await getDoc(doc(firestore, 'users', revieweeId))
      if (userSnap.exists()) {
        const data = userSnap.data()
        const currentCount = data[countField] ?? 0
        const currentAvg = data[ratingField] ?? 0
        const newAvg = (currentAvg * currentCount + rating) / (currentCount + 1)
        await updateDoc(doc(firestore, 'users', revieweeId), {
          [ratingField]: Math.round(newAvg * 10) / 10,
          [countField]: increment(1),
          updatedAt: Date.now()
        })
      }

      const bookingUpdate = reviewType === 'passenger_to_driver'
        ? { passengerRatingOfDriver: rating, passengerReviewOfDriver: reviewText }
        : { driverRatingOfPassenger: rating, driverReviewOfPassenger: reviewText }

      await updateDoc(doc(firestore, 'bookings', bookingId), {
        ...bookingUpdate,
        updatedAt: Date.now()
      })

      setDone(true)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
        {done ? (
          <div className="text-center">
            <p className="text-4xl">⭐</p>
            <h2 className="mt-4 text-xl font-semibold text-slate-900">Thanks for your review!</h2>
            <button
              onClick={onClose}
              className="mt-6 w-full rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <h2 className="text-xl font-semibold text-slate-900">
              Rate {revieweeName}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              How was your experience?
            </p>

            <div className="mt-6 flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onMouseEnter={() => setHovered(star)}
                  onMouseLeave={() => setHovered(0)}
                  onClick={() => setRating(star)}
                  className="text-3xl transition"
                >
                  <span className={(hovered || rating) >= star ? 'text-amber-400' : 'text-slate-200'}>
                    ★
                  </span>
                </button>
              ))}
            </div>
            {rating > 0 && (
              <p className="mt-2 text-center text-sm text-slate-500">
                {['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'][rating]}
              </p>
            )}

            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              rows={3}
              placeholder="Share your experience (optional)…"
              className="mt-5 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />

            <div className="mt-5 flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 rounded-2xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-slate-300"
              >
                Skip
              </button>
              <button
                onClick={handleSubmit}
                disabled={rating === 0 || submitting}
                className="flex-1 rounded-2xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
              >
                {submitting ? 'Submitting…' : 'Submit'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
