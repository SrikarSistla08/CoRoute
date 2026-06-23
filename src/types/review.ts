export type ReviewType = 'driver_to_passenger' | 'passenger_to_driver'

export interface Review {
  id: string
  revieweeId: string
  reviewerId: string
  bookingId: string
  rating: number
  reviewText: string
  reviewType: ReviewType
  createdAt: number
}
