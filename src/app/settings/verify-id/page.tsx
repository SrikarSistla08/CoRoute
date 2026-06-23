'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { doc, updateDoc } from 'firebase/firestore'
import { firestore, storage } from '@/lib/firebase'
import { useAuth } from '@/hooks/useAuth'
import { useUser } from '@/hooks/useUser'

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
    <main className="mx-auto max-w-md px-6 py-16 sm:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Verify your ID</h1>
        <p className="mt-2 text-sm text-slate-600">
          Upload a clear photo of your passport or driver&apos;s license. Our team reviews
          submissions manually within 24 hours.
        </p>

        <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50 p-5 text-sm text-slate-600 space-y-1">
          <p className="font-medium text-slate-800">Accepted documents</p>
          <p>• Passport (front page)</p>
          <p>• Driver&apos;s license (front)</p>
          <p>• File must be JPG or PNG, under 5 MB</p>
        </div>

        {profile?.idVerified ? (
          <div className="mt-8 rounded-2xl bg-emerald-50 px-6 py-5 text-center">
            <p className="text-2xl">✓</p>
            <p className="mt-2 font-semibold text-emerald-800">ID Verified</p>
            <p className="text-sm text-emerald-600">Your identity has been confirmed.</p>
          </div>
        ) : done ? (
          <div className="mt-8 rounded-2xl bg-amber-50 px-6 py-5 text-center">
            <p className="text-2xl">⏳</p>
            <p className="mt-2 font-semibold text-amber-800">Under review</p>
            <p className="text-sm text-amber-600">
              We received your ID and will verify it within 24 hours.
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png"
              onChange={handleUpload}
              className="hidden"
            />
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="w-full rounded-2xl border-2 border-dashed border-slate-300 px-6 py-8 text-sm font-medium text-slate-600 transition hover:border-indigo-400 hover:text-indigo-600 disabled:opacity-60"
            >
              {uploading ? 'Uploading…' : '📎 Choose photo to upload'}
            </button>
            {error && <p className="text-sm text-red-600">{error}</p>}
          </div>
        )}
      </div>
    </main>
  )
}
