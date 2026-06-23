'use client'

import { useEffect, useState } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import { firestore, isConfigured } from '@/lib/firebase'
import { UserProfile } from '@/types/user'

export function useUser(uid?: string) {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!uid || !isConfigured || !firestore) {
      setLoading(false)
      return
    }

    const userDoc = doc(firestore, 'users', uid)
    getDoc(userDoc)
      .then((docSnap) => {
        if (docSnap.exists()) {
          setProfile(docSnap.data() as UserProfile)
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [uid])

  return { profile, loading }
}
