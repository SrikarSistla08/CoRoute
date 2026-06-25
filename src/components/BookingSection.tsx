'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { addDoc, collection, doc, updateDoc, increment } from 'firebase/firestore'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { stripePromise } from '@/lib/stripe'
import { firestore, auth, isConfigured } from '@/lib/firebase'
import { Shield, ArrowLeft } from 'lucide-react'

type Step = 'idle' | 'emergency_contact' | 'payment' | 'done'

interface Props {
  tripId: string
  pricePerSeat: number
  driverId?: string
}

const ecSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  phone: z.string().min(7, 'Enter a valid phone number'),
  relationship: z.string().min(1, 'Relationship is required')
})
type ECValues = z.infer<typeof ecSchema>

export default function BookingSection({ tripId, pricePerSeat, driverId }: Props) {
  const [step, setStep] = useState<Step>('idle')
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [ecData, setEcData] = useState<ECValues | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleStart = () => {
    if (!isConfigured || !auth?.currentUser) {
      setError('Please log in to book a ride')
      return
    }
    setStep('emergency_contact')
  }

  const handleECSubmit = async (data: ECValues) => {
    setError(null)
    setEcData(data)
    try {
      const res = await fetch('/api/payments/create-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: pricePerSeat, tripId })
      })
      const json = await res.json()
      if (!res.ok || !json.clientSecret) {
        await createBooking(data, null)
        setStep('done')
        return
      }
      setClientSecret(json.clientSecret)
      setStep('payment')
    } catch {
      setError('Something went wrong. Please try again.')
    }
  }

  const createBooking = async (ec: ECValues, paymentIntentId: string | null) => {
    const user = auth?.currentUser
    if (!user || !firestore) throw new Error('Not authenticated')

    const bookingRef = await addDoc(collection(firestore, 'bookings'), {
      tripId,
      passengerId: user.uid,
      driverId: driverId ?? null,
      seatsBooked: 1,
      amountPerSeat: pricePerSeat,
      totalAmount: pricePerSeat,
      paymentStatus: paymentIntentId ? 'in_escrow' : 'pending',
      stripePaymentIntentId: paymentIntentId,
      passengerEmergencyContact: ec,
      bookingStatus: 'pending',
      createdAt: Date.now(),
      updatedAt: Date.now()
    })

    await updateDoc(doc(firestore, 'trips', tripId), {
      seatsBooked: increment(1),
      updatedAt: Date.now()
    })

    return bookingRef.id
  }

  if (step === 'done') {
    return (
      <div className="rounded-2xl bg-emerald-50 p-5 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 text-2xl font-bold">
          ✓
        </div>
        <p className="mt-3 font-bold text-emerald-800">Booking requested!</p>
        <p className="mt-1 text-sm text-emerald-600">Waiting for driver confirmation.</p>
      </div>
    )
  }

  if (step === 'idle') {
    return (
      <div className="space-y-2">
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}
        <button
          onClick={handleStart}
          className="btn-primary w-full text-base"
        >
          Book now — ${pricePerSeat}
        </button>
      </div>
    )
  }

  if (step === 'emergency_contact') {
    return (
      <ECForm
        onSubmit={handleECSubmit}
        onBack={() => setStep('idle')}
        error={error}
      />
    )
  }

  if (step === 'payment' && clientSecret) {
    return (
      <Elements stripe={stripePromise} options={{ clientSecret }}>
        <PaymentForm
          clientSecret={clientSecret}
          ecData={ecData!}
          createBooking={createBooking}
          onDone={() => setStep('done')}
          onBack={() => setStep('emergency_contact')}
        />
      </Elements>
    )
  }

  return null
}

function ECForm({
  onSubmit,
  onBack,
  error
}: {
  onSubmit: (data: ECValues) => Promise<void>
  onBack: () => void
  error: string | null
}) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ECValues>({
    resolver: zodResolver(ecSchema)
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <Shield size={16} />
        </div>
        <div>
          <p className="text-sm font-bold text-slate-800">Emergency contact</p>
          <p className="text-xs text-slate-500">Required for your safety.</p>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-slate-700">Contact name</label>
        <input {...register('name')} type="text" className="input-field" />
        {errors.name && <p className="mt-0.5 text-xs text-red-500">{errors.name.message}</p>}
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-slate-700">Phone</label>
        <input {...register('phone')} type="tel" className="input-field" />
        {errors.phone && <p className="mt-0.5 text-xs text-red-500">{errors.phone.message}</p>}
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-slate-700">Relationship</label>
        <select {...register('relationship')} className="input-field">
          <option value="">Select…</option>
          <option value="family">Family</option>
          <option value="spouse">Spouse / Partner</option>
          <option value="friend">Friend</option>
          <option value="colleague">Colleague</option>
        </select>
        {errors.relationship && <p className="mt-0.5 text-xs text-red-500">{errors.relationship.message}</p>}
      </div>

      {error && <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600">{error}</p>}

      <div className="flex gap-2">
        <button type="button" onClick={onBack} className="btn-secondary flex-1">
          <ArrowLeft size={16} />
          Back
        </button>
        <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">
          {isSubmitting ? 'Loading…' : 'Continue →'}
        </button>
      </div>
    </form>
  )
}

function PaymentForm({
  ecData,
  createBooking,
  onDone,
  onBack
}: {
  clientSecret: string
  ecData: ECValues
  createBooking: (ec: ECValues, paymentIntentId: string | null) => Promise<string>
  onDone: () => void
  onBack: () => void
}) {
  const stripe = useStripe()
  const elements = useElements()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handlePay = async () => {
    if (!stripe || !elements) return
    setError(null)
    setSubmitting(true)
    try {
      const { error: stripeError, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: 'if_required'
      })

      if (stripeError) {
        setError(stripeError.message ?? 'Payment failed')
        return
      }

      if (paymentIntent?.status === 'succeeded') {
        await createBooking(ecData, paymentIntent.id)
        onDone()
        router.refresh()
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm font-bold text-slate-800">Payment details</p>
      <PaymentElement />
      {error && <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button type="button" onClick={onBack} className="btn-secondary flex-1">
          <ArrowLeft size={16} />
          Back
        </button>
        <button
          onClick={handlePay}
          disabled={submitting || !stripe}
          className="btn-primary flex-1"
        >
          {submitting ? 'Processing…' : 'Pay & book'}
        </button>
      </div>
    </div>
  )
}
