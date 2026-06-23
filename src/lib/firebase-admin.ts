import {
  initializeApp,
  getApps,
  getApp,
  cert,
  applicationDefault,
  App
} from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { getAuth } from 'firebase-admin/auth'

function getAdminApp(): App {
  if (getApps().length) return getApp()

  const keyPath = process.env.FIREBASE_ADMIN_SDK_KEY
  if (keyPath) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const serviceAccount = require(keyPath)
    return initializeApp({ credential: cert(serviceAccount) })
  }

  return initializeApp({ credential: applicationDefault() })
}

export function getFirestoreAdmin() {
  return getFirestore(getAdminApp())
}

export function getAuthAdmin() {
  return getAuth(getAdminApp())
}
