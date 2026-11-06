import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getEnv } from '../utils/envUtils';

// Tiruvannamalai Spiritual, Stays & Travel Directory Firebase Configuration
export const firebaseConfig = {
  apiKey: getEnv('VITE_FIREBASE_API_KEY') || "AIzaSyDYbHohmkGPaxHf_rDm6ibEZNHIfPNrmg4",
  authDomain: getEnv('VITE_FIREBASE_AUTH_DOMAIN') || "tiruvannamalai-portal.firebaseapp.com",
  projectId: getEnv('VITE_FIREBASE_PROJECT_ID') || "tiruvannamalai-portal",
  storageBucket: getEnv('VITE_FIREBASE_STORAGE_BUCKET') || "tiruvannamalai-portal.firebasestorage.app",
  messagingSenderId: getEnv('VITE_FIREBASE_MESSAGING_SENDER_ID') || "278350292216",
  appId: getEnv('VITE_FIREBASE_APP_ID') || "1:278350292216:web:11ce217c4ba5029f53c70d",
  measurementId: getEnv('VITE_FIREBASE_MEASUREMENT_ID') || "G-WFS6DNQS4P"
};

// Initialize Firebase App (Singleton Pattern)
export const app: FirebaseApp = getApps().length > 0 
  ? getApp() 
  : initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const auth: Auth = getAuth(app);

// Initialize Cloud Firestore
export const db: Firestore = getFirestore(app);

export default app;
