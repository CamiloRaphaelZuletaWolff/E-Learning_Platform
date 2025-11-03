/**
 * Firebase Configuration and Initialization
 * 
 * This file initializes Firebase with proper error handling and security practices.
 * - Lazy initialization to avoid unnecessary calls
 * - Environment variable validation
 * - Type-safe exports
 * - Singleton pattern to prevent multiple initializations
 */

import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { 
  getAuth, 
  Auth,
  connectAuthEmulator,
  setPersistence,
  browserLocalPersistence
} from 'firebase/auth';

// Firebase configuration from environment variables
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

/**
 * Validates that all required Firebase configuration values are present
 * @throws Error if any required config is missing
 */
function validateFirebaseConfig(): void {
  const requiredFields = [
    'apiKey',
    'authDomain',
    'projectId',
    'storageBucket',
    'messagingSenderId',
    'appId',
  ];

  const missingFields = requiredFields.filter(
    (field) => !firebaseConfig[field as keyof typeof firebaseConfig]
  );

  if (missingFields.length > 0) {
    throw new Error(
      `Missing required Firebase configuration: ${missingFields.join(', ')}\n` +
      'Please check your .env.local file and ensure all NEXT_PUBLIC_FIREBASE_* variables are set.\n' +
      'Refer to env.example.txt for the required format.'
    );
  }
}

/**
 * Initialize Firebase App
 * Uses singleton pattern to prevent multiple initializations
 */
let app: FirebaseApp;
let auth: Auth;

export function initializeFirebase(): FirebaseApp {
  // Return existing app if already initialized
  if (getApps().length > 0) {
    return getApps()[0];
  }

  try {
    // Validate configuration before initializing
    validateFirebaseConfig();

    // Initialize Firebase
    app = initializeApp(firebaseConfig);

    console.log('✅ Firebase initialized successfully');
    return app;
  } catch (error) {
    console.error('❌ Firebase initialization error:', error);
    throw error;
  }
}

/**
 * Get Firebase Auth instance with lazy initialization
 * Configures persistence and emulator connection if in development
 */
export function getFirebaseAuth(): Auth {
  if (!auth) {
    const app = initializeFirebase();
    auth = getAuth(app);

    // Set persistence to LOCAL (survives browser restart)
    setPersistence(auth, browserLocalPersistence).catch((error) => {
      console.error('Error setting auth persistence:', error);
    });

    // Connect to Auth Emulator in development (optional)
    // Uncomment if you're using Firebase Emulator Suite
    // if (process.env.NODE_ENV === 'development') {
    //   connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
    // }
  }

  return auth;
}

// Export auth instance for convenience
export { app, auth };

// Initialize on import (will be lazy initialized on first use)
// This ensures Firebase is ready when components mount
if (typeof window !== 'undefined') {
  try {
    initializeFirebase();
  } catch (error) {
    // Silently fail during SSR or if config is missing
    // The error will be shown when trying to use auth
  }
}
