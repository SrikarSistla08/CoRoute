'use client'

import { useEffect, useState } from 'react'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { firestore, isConfigured } from '@/lib/firebase'
import { Trip } from '@/types/trip'

export function useTrips(originCity?: string, destinationCity?: string, driverId?: string) {
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadTrips() {
      setLoading(true)
      if (!isConfigured || !firestore) {
        setTrips([])
        setLoading(false)
        return
      }
      const tripsRef = collection(firestore, 'trips')
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const filters: any[] = []
      if (originCity) filters.push(where('originCity', '==', originCity))
      if (destinationCity) filters.push(where('destinationCity', '==', destinationCity))
      if (driverId) filters.push(where('driverId', '==', driverId))
      const tripsQuery = filters.length ? query(tripsRef, ...filters) : query(tripsRef)
      const snapshot = await getDocs(tripsQuery)
      const data = snapshot.docs.map((doc) => ({ ...(doc.data() as Trip), id: doc.id }))
      setTrips(data)
      setLoading(false)
    }

    loadTrips().catch(() => setLoading(false))
  }, [originCity, destinationCity, driverId])

  return { trips, loading }
}
