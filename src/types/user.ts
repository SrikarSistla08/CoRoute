export interface EmergencyContact {
  name: string
  phone: string
  relationship: string
}

export interface UserProfile {
  uid: string
  email: string
  phone?: string
  displayName: string
  profilePhotoUrl?: string
  idVerified: boolean
  university?: string
  employer?: string
  bio?: string
  totalTripsAsDriver: number
  totalTripsAsPassenger: number
  averageDriverRating: number
  averagePassengerRating: number
  ratingCountAsDriver: number
  ratingCountAsPassenger: number
  emergencyContact?: EmergencyContact
  createdAt: number
  updatedAt: number
  accountStatus: 'active' | 'suspended' | 'deleted'
}
