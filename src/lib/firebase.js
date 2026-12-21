import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCQEogFinKpivkZmMuPt_gxQWyFfbvPVHM",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "nexoapp-638fc.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "nexoapp-638fc",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "nexoapp-638fc.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "31748589093",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:31748589093:web:f759bc7def193541c121cc",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-M2XBE2DVKJ"
}

export const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)

export const firebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId)
export const firebaseMissingVariables = []
