const admin = require('firebase-admin')
const fs = require('fs')

// Expects a service account JSON file path in FIREBASE_ADMIN_SDK_KEY env var
const keyPath = process.env.FIREBASE_ADMIN_SDK_KEY
if (!keyPath) {
  console.error('Set FIREBASE_ADMIN_SDK_KEY to path of service account JSON')
  process.exit(1)
}

const serviceAccount = require(keyPath)
admin.initializeApp({ credential: admin.credential.cert(serviceAccount) })
const db = admin.firestore()

async function seed() {
  try {
    const tripsRef = db.collection('trips')
    const sample = {
      driverId: 'seed_driver_1',
      originCity: 'Nashville',
      originState: 'TN',
      destinationCity: 'Birmingham',
      destinationState: 'AL',
      meetingPointName: 'Walmart Supercenter on 21st Ave N',
      meetingPointAddress: 'Nashville, TN 37203',
      meetingPointCoords: { lat: 36.1627, lng: -86.7816 },
      departureTime: Date.now() + 1000 * 60 * 60 * 24,
      estimatedArrivalTime: Date.now() + 1000 * 60 * 60 * 27,
      dayOfWeek: 'Friday',
      frequency: 'once',
      seatsAvailable: 3,
      seatsBooked: 0,
      pricePerSeat: 25,
      description: 'Sample seeded trip',
      allowPets: false,
      allowLargeLuggage: true,
      carMake: 'Honda CR-V',
      carColor: 'Silver',
      carPlate: 'SEED123',
      status: 'open',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      publishedAt: Date.now()
    }

    await tripsRef.add(sample)
    console.log('Seeded trips collection')
    process.exit(0)
  } catch (err) {
    console.error('Seed failed', err)
    process.exit(1)
  }
}

seed()
