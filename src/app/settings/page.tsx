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
    <main className="mx-auto max-w-xl px-6 py-16 sm:px-8">
      <div className="space-y-6">
        <h1 className="text-3xl font-semibold text-slate-900">Account settings</h1>

        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <label className="block text-sm font-medium text-slate-700">
              Display name
              <input
                type="text"
                {...register('displayName')}
                className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              {errors.displayName && <p className="mt-1 text-xs text-red-600">{errors.displayName.message}</p>}
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Phone
              <input
                type="tel"
                {...register('phone')}
                className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Bio
              <textarea
                rows={3}
                {...register('bio')}
                placeholder="Tell riders about yourself…"
                className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              University <span className="font-normal text-slate-400">(optional)</span>
              <input
                type="text"
                {...register('university')}
                className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Employer <span className="font-normal text-slate-400">(optional)</span>
              <input
                type="text"
                {...register('employer')}
                className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </label>

            {isSubmitSuccessful && (
              <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                Profile updated.
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
            >
              {isSubmitting ? 'Saving…' : 'Save changes'}
            </button>
          </form>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
          <h2 className="font-semibold text-slate-900">Other settings</h2>
          <Link
            href="/settings/emergency-contact"
            className="flex items-center justify-between rounded-2xl border border-slate-100 px-4 py-3 text-sm text-slate-700 hover:border-slate-200 hover:bg-slate-50"
          >
            Emergency contact
            <span className="text-slate-400">→</span>
          </Link>
          <Link
            href="/settings/verify-id"
            className="flex items-center justify-between rounded-2xl border border-slate-100 px-4 py-3 text-sm text-slate-700 hover:border-slate-200 hover:bg-slate-50"
          >
            ID verification
            <span className="text-slate-400">→</span>
          </Link>
        </div>
      </div>
    </main>
  )
}
