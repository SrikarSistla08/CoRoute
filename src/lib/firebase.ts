import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app'
import { getAuth, Auth } from 'firebase/auth'
import { getFirestore, Firestore } from 'firebase/firestore'
import { getStorage, FirebaseStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
}

let app: FirebaseApp | null = null
let auth: Auth | null = null
let firestore: Firestore | null = null
let storage: FirebaseStorage | null = null

const isConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId)

if (isConfigured) {
  try {
    app = !getApps().length ? initializeApp(firebaseConfig) : getApp()
    try {
      auth = getAuth(app)
    } catch (e) {
      console.warn('Firebase auth init failed:', e)
    }
    try {
      firestore = getFirestore(app)
    } catch (e) {
      console.warn('Firestore init failed:', e)
    }
    try {
      storage = getStorage(app)
    } catch (e) {
      console.warn('Storage init failed:', e)
    }
  } catch (e) {
    console.warn('Firebase initialization error:', e)
  }
} else {
  console.warn('Firebase not configured. Set NEXT_PUBLIC_FIREBASE_* env vars in .env.local')
}

export { isConfigured }
export { auth, firestore, storage }
