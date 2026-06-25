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
import { Phone, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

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
    <main className="page-container py-8 sm:py-12">
      <div className="mx-auto max-w-sm">
        <Link href="/settings" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-700 mb-6">
          <ArrowLeft size={16} />
          Back to settings
        </Link>

        <div className="card p-6 sm:p-8">
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <Phone size={24} />
            </div>
            <h1 className="mt-4 text-xl font-bold text-slate-900">Emergency contact</h1>
            <p className="mt-1 text-sm text-slate-500">
              Who should we contact in case of an emergency?
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Full name</label>
              <input type="text" {...register('name')} className="input-field" />
              {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Phone number</label>
              <input type="tel" {...register('phone')} className="input-field" placeholder="+1-205-555-0000" />
              {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone.message}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Relationship</label>
              <select {...register('relationship')} className="input-field">
                <option value="">Select…</option>
                <option value="family">Family</option>
                <option value="spouse">Spouse / Partner</option>
                <option value="friend">Friend</option>
                <option value="colleague">Colleague</option>
              </select>
              {errors.relationship && <p className="mt-1 text-xs text-red-500">{errors.relationship.message}</p>}
            </div>

            {isSubmitSuccessful && (
              <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                Emergency contact saved.
              </p>
            )}

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
              {isSubmitting ? 'Saving…' : 'Save contact'}
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}
