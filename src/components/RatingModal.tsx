'use client'

import { useState } from 'react'
import { addDoc, collection, doc, updateDoc, getDoc, increment } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'
import { useAuth } from '@/hooks/useAuth'
import { ReviewType } from '@/types/review'
import { Star, X } from 'lucide-react'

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md card p-8">
        {done ? (
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-50 text-4xl">
              <Star size={36} className="fill-amber-400 text-amber-400" />
            </div>
            <h2 className="mt-5 text-xl font-bold text-slate-900">Thanks for your review!</h2>
            <button onClick={onClose} className="btn-primary mt-6 w-full">
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Rate {revieweeName}</h2>
              <button onClick={onClose} className="rounded-xl p-2 text-slate-400 hover:bg-surface-100 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            <p className="mt-1 text-sm text-slate-500">How was your experience?</p>

            <div className="mt-6 flex justify-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onMouseEnter={() => setHovered(star)}
                  onMouseLeave={() => setHovered(0)}
                  onClick={() => setRating(star)}
                  className="p-1 transition"
                >
                  <Star
                    size={32}
                    className={`transition ${
                      (hovered || rating) >= star
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-surface-200'
                    }`}
                  />
                </button>
              ))}
            </div>
            {rating > 0 && (
              <p className="mt-2 text-center text-sm font-medium text-slate-600">
                {['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'][rating]}
              </p>
            )}

            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              rows={3}
              placeholder="Share your experience (optional)…"
              className="input-field mt-5"
            />

            <div className="mt-5 flex gap-3">
              <button onClick={onClose} className="btn-secondary flex-1">
                Skip
              </button>
              <button
                onClick={handleSubmit}
                disabled={rating === 0 || submitting}
                className="btn-primary flex-1"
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
