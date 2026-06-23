'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { doc, updateDoc } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'
import { useAuth } from '@/hooks/useAuth'
import { useUser } from '@/hooks/useUser'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  phone: z.string().min(7, 'Enter a valid phone number'),
  relationship: z.string().min(1, 'Relationship is required')
})

type FormValues = z.infer<typeof schema>

export default function EmergencyContactPage() {
  const { user, loading: authLoading } = useAuth()
  const { profile } = useUser(user?.uid)
  const router = useRouter()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isSubmitSuccessful }
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login')
  }, [authLoading, user, router])

  useEffect(() => {
    if (profile?.emergencyContact) {
      reset(profile.emergencyContact)
    }
  }, [profile, reset])

  const onSubmit = async (data: FormValues) => {
    if (!user || !firestore) return
    await updateDoc(doc(firestore, 'users', user.uid), {
      emergencyContact: data,
      updatedAt: Date.now()
    })
  }

  return (
    <main className="mx-auto max-w-md px-6 py-16 sm:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Emergency contact</h1>
        <p className="mt-2 text-sm text-slate-600">
          Who should be contacted in case of an emergency during a trip?
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
          <label className="block text-sm font-medium text-slate-700">
            Full name
            <input
              type="text"
              {...register('name')}
              className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Phone number
            <input
              type="tel"
              {...register('phone')}
              placeholder="+1-205-555-0000"
              className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Relationship
            <select
              {...register('relationship')}
              className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="">Select…</option>
              <option value="family">Family</option>
              <option value="spouse">Spouse / Partner</option>
              <option value="friend">Friend</option>
              <option value="colleague">Colleague</option>
            </select>
            {errors.relationship && <p className="mt-1 text-xs text-red-600">{errors.relationship.message}</p>}
          </label>

          {isSubmitSuccessful && (
            <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              Emergency contact saved.
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
          >
            {isSubmitting ? 'Saving…' : 'Save contact'}
          </button>
        </form>
      </div>
    </main>
  )
}
