export type PaymentStatus = 'in_escrow' | 'released' | 'refunded' | 'failed'
export type BookingStatus = 'confirmed' | 'pending' | 'cancelled' | 'completed'

export interface Booking {
  id: string
  tripId: string
  passengerId: string
  driverId: string
  seatsBooked: number
  amountPerSeat: number
  totalAmount: number
  paymentStatus: PaymentStatus
  stripePaymentIntentId?: string
  stripeChargeId?: string
  passengerEmergencyContact: {
    name: string
    phone: string
    relationship: string
  }
  bookingStatus: BookingStatus
  confirmedAt?: number
  cancelledAt?: number
  completedAt?: number
  passengerRatingOfDriver?: number | null
  passengerReviewOfDriver?: string | null
  driverRatingOfPassenger?: number | null
  driverReviewOfPassenger?: string | null
  createdAt: number
  updatedAt: number
}
