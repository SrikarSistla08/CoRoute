'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { doc, updateDoc } from 'firebase/firestore'
import { firestore, storage } from '@/lib/firebase'
import { useAuth } from '@/hooks/useAuth'
import { useUser } from '@/hooks/useUser'
import { Shield, ArrowLeft, Upload, CheckCircle, Clock } from 'lucide-react'

export default function VerifyIdPage() {
  const { user, loading: authLoading } = useAuth()
  const { profile } = useUser(user?.uid)
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login')
  }, [authLoading, user, router])

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user || !storage || !firestore) return

    setError(null)
    setUploading(true)
    try {
      const storageRef = ref(storage, `users/${user.uid}/id_photo.jpg`)
      await uploadBytes(storageRef, file)
      const url = await getDownloadURL(storageRef)
      await updateDoc(doc(firestore, 'users', user.uid), {
        idPhotoUrl: url,
        idVerified: false,
        updatedAt: Date.now()
      })
      setDone(true)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  if (authLoading) return null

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
              <Shield size={24} />
            </div>
            <h1 className="mt-4 text-xl font-bold text-slate-900">Verify your ID</h1>
            <p className="mt-1 text-sm text-slate-500 leading-relaxed">
              Upload a clear photo of your passport or driver&apos;s license.
            </p>
          </div>

          <div className="mt-6 rounded-2xl bg-surface-50 p-5 text-sm text-slate-600 space-y-1.5">
            <p className="font-semibold text-slate-800">Accepted documents</p>
            <p className="text-slate-500">• Passport (front page)</p>
            <p className="text-slate-500">• Driver&apos;s license (front)</p>
            <p className="text-slate-500">• JPG or PNG, under 5 MB</p>
          </div>

          {profile?.idVerified ? (
            <div className="mt-8 rounded-2xl bg-emerald-50 px-6 py-6 text-center">
              <CheckCircle size={36} className="mx-auto text-emerald-500" />
              <p className="mt-3 font-bold text-emerald-800">ID Verified</p>
              <p className="text-sm text-emerald-600">Your identity has been confirmed.</p>
            </div>
          ) : done ? (
            <div className="mt-8 rounded-2xl bg-amber-50 px-6 py-6 text-center">
              <Clock size={36} className="mx-auto text-amber-500" />
              <p className="mt-3 font-bold text-amber-800">Under review</p>
              <p className="text-sm text-amber-600">We&apos;ll verify it within 24 hours.</p>
            </div>
          ) : (
            <div className="mt-8 space-y-4">
              <input ref={fileRef} type="file" accept="image/jpeg,image/png" onChange={handleUpload} className="hidden" />
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-surface-300 px-6 py-8 text-sm font-medium text-slate-500 transition hover:border-brand-400 hover:text-brand-600 disabled:opacity-50"
              >
                <Upload size={28} className="text-surface-400" />
                {uploading ? 'Uploading…' : 'Choose photo'}
              </button>
              {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
