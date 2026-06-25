"use client"

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { addDoc, collection } from 'firebase/firestore'
import { auth, firestore } from '@/lib/firebase'
import { useRouter } from 'next/navigation'
import { Plus, MapPin, Calendar, Users, DollarSign, Car } from 'lucide-react'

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
    <main className="page-container py-8 sm:py-12">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <Plus size={20} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Post a Trip</h1>
            <p className="text-sm text-slate-500">Create a new ride and find passengers along your route.</p>
          </div>
        </div>

        <div className="card p-6 sm:p-10">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            <fieldset>
              <legend className="flex items-center gap-2 text-sm font-bold text-slate-800 mb-4">
                <MapPin size={16} className="text-brand-600" />
                Route
              </legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Origin city</label>
                  <input type="text" {...register('originCity')} className="input-field" />
                  {errors.originCity && <p className="mt-1 text-xs text-red-500">{errors.originCity.message}</p>}
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">State</label>
                  <input type="text" {...register('originState')} className="input-field" />
                  {errors.originState && <p className="mt-1 text-xs text-red-500">{errors.originState.message}</p>}
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Destination city</label>
                  <input type="text" {...register('destinationCity')} className="input-field" />
                  {errors.destinationCity && <p className="mt-1 text-xs text-red-500">{errors.destinationCity.message}</p>}
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">State</label>
                  <input type="text" {...register('destinationState')} className="input-field" />
                  {errors.destinationState && <p className="mt-1 text-xs text-red-500">{errors.destinationState.message}</p>}
                </div>
              </div>
            </fieldset>

            <fieldset>
              <legend className="flex items-center gap-2 text-sm font-bold text-slate-800 mb-4">
                <MapPin size={16} className="text-brand-600" />
                Meeting point
              </legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Location name</label>
                  <input type="text" {...register('meetingPointName')} className="input-field" placeholder="Walmart, Starbucks, etc." />
                  {errors.meetingPointName && <p className="mt-1 text-xs text-red-500">{errors.meetingPointName.message}</p>}
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Address</label>
                  <input type="text" {...register('meetingPointAddress')} className="input-field" />
                  {errors.meetingPointAddress && <p className="mt-1 text-xs text-red-500">{errors.meetingPointAddress.message}</p>}
                </div>
              </div>
            </fieldset>

            <fieldset>
              <legend className="flex items-center gap-2 text-sm font-bold text-slate-800 mb-4">
                <Calendar size={16} className="text-brand-600" />
                Schedule & pricing
              </legend>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Departure</label>
                  <input type="datetime-local" {...register('departureTime')} className="input-field" />
                  {errors.departureTime && <p className="mt-1 text-xs text-red-500">{errors.departureTime.message}</p>}
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Seats</label>
                  <input type="number" {...register('seatsAvailable', { valueAsNumber: true })} className="input-field" />
                  {errors.seatsAvailable && <p className="mt-1 text-xs text-red-500">{errors.seatsAvailable.message}</p>}
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Price per seat</label>
                  <input type="number" step="0.01" {...register('pricePerSeat', { valueAsNumber: true })} className="input-field" />
                  {errors.pricePerSeat && <p className="mt-1 text-xs text-red-500">{errors.pricePerSeat.message}</p>}
                </div>
              </div>
            </fieldset>

            <fieldset>
              <legend className="flex items-center gap-2 text-sm font-bold text-slate-800 mb-4">
                <Car size={16} className="text-brand-600" />
                Car details <span className="font-normal text-slate-400">(optional)</span>
              </legend>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Make</label>
                  <input type="text" {...register('carMake')} className="input-field" placeholder="Honda" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Color</label>
                  <input type="text" {...register('carColor')} className="input-field" placeholder="Silver" />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">License plate</label>
                  <input type="text" {...register('carPlate')} className="input-field" />
                </div>
              </div>
            </fieldset>

            <fieldset>
              <legend className="flex items-center gap-2 text-sm font-bold text-slate-800 mb-4">
                <Users size={16} className="text-brand-600" />
                Preferences
              </legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex items-center gap-3 rounded-2xl border border-surface-200 px-4 py-3 cursor-pointer hover:bg-surface-50">
                  <input type="checkbox" {...register('allowPets')} className="h-4 w-4 rounded border-surface-300 text-brand-600 focus:ring-brand-500" />
                  <span className="text-sm font-medium text-slate-700">Allow pets</span>
                </label>
                <label className="flex items-center gap-3 rounded-2xl border border-surface-200 px-4 py-3 cursor-pointer hover:bg-surface-50">
                  <input type="checkbox" {...register('allowLargeLuggage')} className="h-4 w-4 rounded border-surface-300 text-brand-600 focus:ring-brand-500" defaultChecked />
                  <span className="text-sm font-medium text-slate-700">Allow large luggage</span>
                </label>
              </div>
            </fieldset>

            <fieldset>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Description <span className="font-normal text-slate-400">(optional)</span></label>
              <textarea
                rows={3}
                {...register('description')}
                className="input-field"
                placeholder="Tell passengers about your trip…"
              />
            </fieldset>

            <div className="flex justify-end border-t border-surface-200 pt-6">
              <button type="submit" disabled={isSubmitting} className="btn-primary gap-2">
                <Plus size={16} />
                {isSubmitting ? 'Posting…' : 'Post Trip'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  )
}
