'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createUserWithEmailAndPassword, updateProfile, sendEmailVerification } from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import { auth, firestore } from '@/lib/firebase'
import { UserPlus } from 'lucide-react'

const signupSchema = z.object({
  displayName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().optional()
})

type SignupFormValues = z.infer<typeof signupSchema>

export default function SignupPage() {
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<SignupFormValues>({ resolver: zodResolver(signupSchema) })

  const onSubmit = async (data: SignupFormValues) => {
    setError(null)
    try {
      const cred = await createUserWithEmailAndPassword(auth!, data.email, data.password)
      const user = cred.user
      await updateProfile(user, { displayName: data.displayName })
      await sendEmailVerification(user)
      await setDoc(doc(firestore!, 'users', user.uid), {
        uid: user.uid,
        email: user.email,
        phone: data.phone || '',
        displayName: data.displayName,
        idVerified: false,
        totalTripsAsDriver: 0,
        totalTripsAsPassenger: 0,
        averageDriverRating: 0,
        averagePassengerRating: 0,
        ratingCountAsDriver: 0,
        ratingCountAsPassenger: 0,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        accountStatus: 'active'
      })
      router.push('/verify-email')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Signup failed')
    }
  }

  return (
    <main className="flex min-h-[calc(100vh-73px)] items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        <div className="card p-8">
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <UserPlus size={24} />
            </div>
            <h1 className="mt-4 text-2xl font-bold text-slate-900">Create account</h1>
            <p className="mt-1 text-sm text-slate-500">
              Already have an account?{' '}
              <Link href="/login" className="font-medium text-brand-600 hover:text-brand-500">
                Log in
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Full name</label>
              <input
                type="text"
                {...register('displayName')}
                className="input-field"
                placeholder="Sarah Johnson"
              />
              {errors.displayName && <p className="mt-1 text-xs text-red-500">{errors.displayName.message}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
              <input
                type="email"
                {...register('email')}
                className="input-field"
                placeholder="you@example.com"
              />
              {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Phone <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                type="tel"
                {...register('phone')}
                className="input-field"
                placeholder="+1-615-555-0000"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
              <input
                type="password"
                {...register('password')}
                className="input-field"
                placeholder="At least 6 characters"
              />
              {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
            </div>

            {error && (
              <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full"
            >
              {isSubmitting ? 'Creating account…' : 'Create account'}
            </button>

            <p className="text-center text-xs text-slate-400">
              By signing up you agree to our terms of service and privacy policy.
            </p>
          </form>
        </div>
      </div>
    </main>
  )
}
