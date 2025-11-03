/**
 * Firebase Admin SDK Configuration
 * 
 * This module initializes Firebase Admin SDK for server-side authentication.
 * It verifies ID tokens from the frontend and manages custom claims for roles.
 * 
 * Security: Service account keys should NEVER be committed to version control.
 */

import * as admin from 'firebase-admin';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';

let firebaseApp: admin.app.App;

/**
 * Initialize Firebase Admin SDK
 * Supports two configuration methods:
 * 1. Service account JSON file (development)
 * 2. Environment variables (production/CI)
 */
export const initializeFirebaseAdmin = (configService: ConfigService) => {
  if (firebaseApp) {
    return firebaseApp;
  }

  try {
    // Method 1: Try to load from service account file
    const serviceAccountPath = configService.get<string>('FIREBASE_SERVICE_ACCOUNT_PATH');
    
    if (serviceAccountPath && fs.existsSync(path.resolve(serviceAccountPath))) {
      const serviceAccount = JSON.parse(
        fs.readFileSync(path.resolve(serviceAccountPath), 'utf8')
      );

      firebaseApp = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
        projectId: serviceAccount.project_id,
      });

      console.log('✅ Firebase Admin initialized with service account file');
      return firebaseApp;
    }

    // Method 2: Load from environment variables
    const projectId = configService.get<string>('FIREBASE_PROJECT_ID');
    const clientEmail = configService.get<string>('FIREBASE_CLIENT_EMAIL');
    const privateKey = configService.get<string>('FIREBASE_PRIVATE_KEY');

    if (projectId && clientEmail && privateKey) {
      // Replace escaped newlines in private key
      const formattedPrivateKey = privateKey.replace(/\\n/g, '\n');

      firebaseApp = admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail,
          privateKey: formattedPrivateKey,
        }),
        projectId,
      });

      console.log('✅ Firebase Admin initialized with environment variables');
      return firebaseApp;
    }

    throw new Error(
      'Firebase configuration not found. Please provide either:\n' +
      '1. FIREBASE_SERVICE_ACCOUNT_PATH in .env, or\n' +
      '2. FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY'
    );
  } catch (error) {
    console.error('❌ Firebase Admin initialization failed:', error.message);
    throw error;
  }
};

/**
 * Get Firebase Admin instance
 */
export const getFirebaseAdmin = (): admin.app.App => {
  if (!firebaseApp) {
    throw new Error('Firebase Admin not initialized. Call initializeFirebaseAdmin first.');
  }
  return firebaseApp;
};

/**
 * Get Firebase Auth instance
 */
export const getFirebaseAuth = (): admin.auth.Auth => {
  return getFirebaseAdmin().auth();
};

/**
 * Verify Firebase ID token
 * @param idToken - ID token from frontend
 * @returns Decoded token with user info and custom claims
 */
export const verifyIdToken = async (idToken: string): Promise<admin.auth.DecodedIdToken> => {
  try {
    const decodedToken = await getFirebaseAuth().verifyIdToken(idToken);
    return decodedToken;
  } catch (error) {
    console.error('Token verification failed:', error.message);
    throw new Error('Invalid or expired token');
  }
};

/**
 * Set custom claims for a user (admin only)
 * @param uid - Firebase user ID
 * @param claims - Custom claims object (e.g., { role: 'admin' })
 */
export const setCustomClaims = async (
  uid: string,
  claims: { [key: string]: any }
): Promise<void> => {
  try {
    await getFirebaseAuth().setCustomUserClaims(uid, claims);
    console.log(`✅ Custom claims set for user ${uid}:`, claims);
  } catch (error) {
    console.error('Failed to set custom claims:', error.message);
    throw error;
  }
};

/**
 * Get user by UID
 * @param uid - Firebase user ID
 * @returns Firebase user record
 */
export const getUser = async (uid: string): Promise<admin.auth.UserRecord> => {
  try {
    return await getFirebaseAuth().getUser(uid);
  } catch (error) {
    console.error('Failed to get user:', error.message);
    throw error;
  }
};

/**
 * Delete user by UID
 * @param uid - Firebase user ID
 */
export const deleteUser = async (uid: string): Promise<void> => {
  try {
    await getFirebaseAuth().deleteUser(uid);
    console.log(`✅ User ${uid} deleted from Firebase`);
  } catch (error) {
    console.error('Failed to delete user:', error.message);
    throw error;
  }
};
