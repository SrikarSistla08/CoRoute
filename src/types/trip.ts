export type TripStatus = 'open' | 'full' | 'in_progress' | 'completed' | 'cancelled'

export interface Trip {
  id: string
  driverId: string
  originCity: string
  originState: string
  destinationCity: string
  destinationState: string
  meetingPointName: string
  meetingPointAddress: string
  meetingPointCoords: { lat: number; lng: number }
  departureTime: number
  estimatedArrivalTime: number
  dayOfWeek: string
  frequency: 'once' | 'weekly' | 'recurring'
  seatsAvailable: number
  seatsBooked: number
  pricePerSeat: number
  description: string
  allowPets: boolean
  allowLargeLuggage: boolean
  carMake: string
  carColor: string
  carPlate: string
  status: TripStatus
  cancellationReason: string | null
  cancelledAt: number | null
  createdAt: number
  updatedAt: number
  publishedAt: number
}
