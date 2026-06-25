'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { doc, updateDoc } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'
import { useAuth } from '@/hooks/useAuth'
import { useUser } from '@/hooks/useUser'
import { Settings, ChevronRight, Shield, Phone } from 'lucide-react'

const schema = z.object({
  displayName: z.string().min(2, 'Name is required'),
  phone: z.string().optional(),
  bio: z.string().max(300).optional(),
  university: z.string().optional(),
  employer: z.string().optional()
})

type FormValues = z.infer<typeof schema>

export default function SettingsPage() {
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
    if (profile) {
      reset({
        displayName: profile.displayName,
        phone: profile.phone ?? '',
        bio: profile.bio ?? '',
        university: profile.university ?? '',
        employer: profile.employer ?? ''
      })
    }
  }, [profile, reset])

  const onSubmit = async (data: FormValues) => {
    if (!user || !firestore) return
    await updateDoc(doc(firestore, 'users', user.uid), {
      ...data,
      updatedAt: Date.now()
    })
  }

  if (authLoading) return null

  return (
    <main className="page-container py-8 sm:py-12">
      <div className="mx-auto max-w-xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <Settings size={20} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Account settings</h1>
            <p className="text-sm text-slate-500">Manage your profile and preferences.</p>
          </div>
        </div>

        <div className="card p-6 sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Display name</label>
              <input type="text" {...register('displayName')} className="input-field" />
              {errors.displayName && <p className="mt-1 text-xs text-red-500">{errors.displayName.message}</p>}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Phone</label>
              <input type="tel" {...register('phone')} className="input-field" />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Bio</label>
              <textarea rows={3} {...register('bio')} className="input-field" placeholder="Tell riders about yourself…" />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">University <span className="font-normal text-slate-400">(optional)</span></label>
              <input type="text" {...register('university')} className="input-field" />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Employer <span className="font-normal text-slate-400">(optional)</span></label>
              <input type="text" {...register('employer')} className="input-field" />
            </div>

            {isSubmitSuccessful && (
              <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                Profile updated successfully.
              </p>
            )}

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
              {isSubmitting ? 'Saving…' : 'Save changes'}
            </button>
          </form>
        </div>

        <div className="card mt-6 p-4 space-y-1">
          <Link
            href="/settings/emergency-contact"
            className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium text-slate-700 hover:bg-surface-50 transition"
          >
            <span className="flex items-center gap-3">
              <Phone size={16} className="text-slate-400" />
              Emergency contact
            </span>
            <ChevronRight size={16} className="text-slate-400" />
          </Link>
          <Link
            href="/settings/verify-id"
            className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium text-slate-700 hover:bg-surface-50 transition"
          >
            <span className="flex items-center gap-3">
              <Shield size={16} className="text-slate-400" />
              ID verification
            </span>
            <ChevronRight size={16} className="text-slate-400" />
          </Link>
        </div>
      </div>
    </main>
  )
}
