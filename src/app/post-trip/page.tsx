"use client"

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { addDoc, collection } from 'firebase/firestore'
import { auth, firestore } from '@/lib/firebase'
import { useRouter } from 'next/navigation'

const tripSchema = z.object({
  originCity: z.string().min(1, 'Origin city is required'),
  originState: z.string().min(1, 'Origin state is required'),
  destinationCity: z.string().min(1, 'Destination city is required'),
  destinationState: z.string().min(1, 'Destination state is required'),
  meetingPointName: z.string().min(1, 'Meeting point name is required'),
  meetingPointAddress: z.string().min(1, 'Meeting point address is required'),
  departureTime: z.string().min(1, 'Departure date and time is required'),
  seatsAvailable: z.number().min(1, 'At least 1 seat is required'),
  pricePerSeat: z.number().min(1, 'Price per seat is required'),
  description: z.string().optional(),
  carMake: z.string().optional(),
  carColor: z.string().optional(),
  carPlate: z.string().optional(),
  allowPets: z.boolean(),
  allowLargeLuggage: z.boolean()
})

type TripFormValues = z.infer<typeof tripSchema>

export default function PostTripPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<TripFormValues>({
    resolver: zodResolver(tripSchema),
    defaultValues: {
      originCity: 'Nashville',
      originState: 'TN',
      destinationCity: 'Birmingham',
      destinationState: 'AL',
      allowPets: false,
      allowLargeLuggage: true,
      seatsAvailable: 1,
      pricePerSeat: 25
    }
  })

  const router = useRouter()

  const onSubmit = async (data: TripFormValues) => {
    try {
      const user = auth?.currentUser
      if (!user) {
        alert('Please log in to post a trip')
        return
      }

      const departureTs = new Date(data.departureTime).getTime()
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
      const dayOfWeek = dayNames[new Date(departureTs).getDay()]

      const trip = {
        driverId: user.uid,
        originCity: data.originCity,
        originState: data.originState,
        destinationCity: data.destinationCity,
        destinationState: data.destinationState,
        meetingPointName: data.meetingPointName,
        meetingPointAddress: data.meetingPointAddress,
        meetingPointCoords: { lat: 0, lng: 0 },
        departureTime: departureTs,
        estimatedArrivalTime: null,
        dayOfWeek,
        frequency: 'once',
        seatsAvailable: data.seatsAvailable,
        seatsBooked: 0,
        pricePerSeat: data.pricePerSeat,
        description: data.description || '',
        allowPets: data.allowPets,
        allowLargeLuggage: data.allowLargeLuggage,
        carMake: data.carMake || '',
        carColor: data.carColor || '',
        carPlate: data.carPlate || '',
        status: 'open',
        cancellationReason: null,
        cancelledAt: null,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        publishedAt: Date.now()
      }

      const ref = await addDoc(collection(firestore!, 'trips'), trip)
      router.push(`/trips/${ref.id}`)
    } catch (err) {
      console.error(err)
      alert('Failed to create trip')
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-16 sm:px-8 lg:px-12">
      <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
        <h1 className="text-3xl font-semibold text-slate-900">Post a Trip</h1>
        <p className="mt-3 text-slate-600">Create a new ride from Nashville to Birmingham or another corridor.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-10 space-y-8">
          <section className="grid gap-6 sm:grid-cols-2">
            <label className="space-y-2 text-sm font-medium text-slate-700">
              Origin city
              <input
                type="text"
                {...register('originCity')}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              {errors.originCity && <p className="text-xs text-red-600">{errors.originCity.message}</p>}
            </label>

            <label className="space-y-2 text-sm font-medium text-slate-700">
              Origin state
              <input
                type="text"
                {...register('originState')}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              {errors.originState && <p className="text-xs text-red-600">{errors.originState.message}</p>}
            </label>
          </section>

          <section className="grid gap-6 sm:grid-cols-2">
            <label className="space-y-2 text-sm font-medium text-slate-700">
              Destination city
              <input
                type="text"
                {...register('destinationCity')}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              {errors.destinationCity && <p className="text-xs text-red-600">{errors.destinationCity.message}</p>}
            </label>

            <label className="space-y-2 text-sm font-medium text-slate-700">
              Destination state
              <input
                type="text"
                {...register('destinationState')}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              {errors.destinationState && <p className="text-xs text-red-600">{errors.destinationState.message}</p>}
            </label>
          </section>

          <section className="grid gap-6 sm:grid-cols-2">
            <label className="space-y-2 text-sm font-medium text-slate-700">
              Meeting point name
              <input
                type="text"
                {...register('meetingPointName')}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              {errors.meetingPointName && <p className="text-xs text-red-600">{errors.meetingPointName.message}</p>}
            </label>

            <label className="space-y-2 text-sm font-medium text-slate-700">
              Meeting point address
              <input
                type="text"
                {...register('meetingPointAddress')}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              {errors.meetingPointAddress && <p className="text-xs text-red-600">{errors.meetingPointAddress.message}</p>}
            </label>
          </section>

          <section className="grid gap-6 sm:grid-cols-2">
            <label className="space-y-2 text-sm font-medium text-slate-700">
              Departure date & time
              <input
                type="datetime-local"
                {...register('departureTime')}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              {errors.departureTime && <p className="text-xs text-red-600">{errors.departureTime.message}</p>}
            </label>

            <label className="space-y-2 text-sm font-medium text-slate-700">
              Seats available
              <input
                type="number"
                {...register('seatsAvailable', { valueAsNumber: true })}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              {errors.seatsAvailable && <p className="text-xs text-red-600">{errors.seatsAvailable.message}</p>}
            </label>
          </section>

          <section className="grid gap-6 sm:grid-cols-2">
            <label className="space-y-2 text-sm font-medium text-slate-700">
              Price per seat (USD)
              <input
                type="number"
                step="0.01"
                {...register('pricePerSeat', { valueAsNumber: true })}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              {errors.pricePerSeat && <p className="text-xs text-red-600">{errors.pricePerSeat.message}</p>}
            </label>

            <label className="space-y-2 text-sm font-medium text-slate-700">
              Description
              <textarea
                rows={4}
                {...register('description')}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </label>
          </section>

          <section className="grid gap-6 sm:grid-cols-3">
            <label className="space-y-2 text-sm font-medium text-slate-700">
              Car make
              <input type="text" {...register('carMake')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-700">
              Car color
              <input type="text" {...register('carColor')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
            </label>
            <label className="space-y-2 text-sm font-medium text-slate-700">
              License plate
              <input type="text" {...register('carPlate')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
            </label>
          </section>

          <section className="grid gap-6 sm:grid-cols-2">
            <label className="inline-flex items-center gap-3 text-sm font-medium text-slate-700">
              <input type="checkbox" {...register('allowPets')} className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
              Allow pets
            </label>
            <label className="inline-flex items-center gap-3 text-sm font-medium text-slate-700">
              <input type="checkbox" {...register('allowLargeLuggage')} className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" defaultChecked />
              Allow large luggage
            </label>
          </section>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {isSubmitting ? 'Posting...' : 'Post Trip'}
            </button>
          </div>
        </form>
      </div>
    </main>
  )
}
