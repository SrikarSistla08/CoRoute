'use client'

import { useEffect, useState } from 'react'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { firestore, isConfigured } from '@/lib/firebase'
import { Booking } from '@/types/booking'

export function useBookings(userId?: string) {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId || !isConfigured || !firestore) {
      setLoading(false)
      return
    }

    const bookingsRef = collection(firestore, 'bookings')
    const q = query(bookingsRef, where('passengerId', '==', userId))

    getDocs(q)
      .then((snapshot) => {
        const data = snapshot.docs.map((d) => ({ ...(d.data() as Booking), id: d.id }))
        setBookings(data)
      })
      .catch(() => setBookings([]))
      .finally(() => setLoading(false))
  }, [userId])

  return { bookings, loading }
}
