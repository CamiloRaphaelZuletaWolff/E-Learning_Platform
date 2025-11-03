'use client';

/**
 * Authentication Context Provider
 * 
 * This context provides global authentication state and methods throughout the app.
 * 
 * Features:
 * - Real-time auth state synchronization with Firebase
 * - Role-based access control using Firebase Custom Claims
 * - Secure token management
 * - Error handling and loading states
 * - Automatic token refresh
 * - Email verification support
 * 
 * Security considerations:
 * - Custom claims are fetched from ID token (server-side set)
 * - Tokens are automatically refreshed by Firebase
 * - User data is validated before setting state
 * - Logout clears all local state
 */

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
} from 'firebase/auth';
import { getFirebaseAuth } from '@/lib/firebase';
import { User, UserRole, AuthContextType, CustomClaims } from '@/types';

// Create context with undefined default (will throw error if used outside provider)
const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Hook to use auth context
 * @throws Error if used outside AuthProvider
 */
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const auth = getFirebaseAuth();

  /**
   * Extract role from Firebase custom claims
   * Custom claims must be set via Firebase Admin SDK (will be done in backend)
   */
  const extractUserRole = async (firebaseUser: FirebaseUser): Promise<UserRole> => {
    try {
      // Force token refresh to get latest custom claims
      const idTokenResult = await firebaseUser.getIdTokenResult(true);
      const claims = idTokenResult.claims as CustomClaims;

      // Check custom claims for role
      if (claims.role && ['student', 'teacher', 'admin'].includes(claims.role)) {
        return claims.role;
      }

      // Default role if no custom claim is set
      // In production, this should be set during user creation via backend
      console.warn('No role found in custom claims, defaulting to student');
      return 'student';
    } catch (error) {
      console.error('Error extracting user role:', error);
      return 'student'; // Fallback to student role
    }
  };

  /**
   * Convert Firebase User to our User interface
   */
  const mapFirebaseUserToUser = async (firebaseUser: FirebaseUser): Promise<User> => {
    const role = await extractUserRole(firebaseUser);

    return {
      id: firebaseUser.uid,
      email: firebaseUser.email || '',
      name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
      role,
      profileImage: firebaseUser.photoURL || undefined,
      emailVerified: firebaseUser.emailVerified,
      createdAt: firebaseUser.metadata.creationTime
        ? new Date(firebaseUser.metadata.creationTime)
        : new Date(),
    };
  };

  /**
   * Listen to auth state changes
   * This runs once on mount and whenever auth state changes
   */
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          // User is signed in
          const mappedUser = await mapFirebaseUserToUser(firebaseUser);
          setUser(mappedUser);
          setError(null);
        } else {
          // User is signed out
          setUser(null);
        }
      } catch (err) {
        console.error('Error in auth state change:', err);
        setError('Failed to authenticate user');
        setUser(null);
      } finally {
        setLoading(false);
      }
    });

    // Cleanup subscription
    return () => unsubscribe();
  }, [auth]);

  /**
   * Sign up new user with email and password
   * Also sets display name and sends verification email
   */
  const signup = useCallback(
    async (email: string, password: string, name: string, role: UserRole): Promise<void> => {
      try {
        setLoading(true);
        setError(null);

        // Create user account
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);

        // Update profile with display name
        await updateProfile(userCredential.user, {
          displayName: name,
        });

        // Send email verification
        if (process.env.NEXT_PUBLIC_ENABLE_EMAIL_VERIFICATION !== 'false') {
          await sendEmailVerification(userCredential.user);
        }

        // TODO: Call backend API to set custom claims for role
        // This is a placeholder - in production, call your backend endpoint:
        // await fetch('/api/users/set-role', {
        //   method: 'POST',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify({ uid: userCredential.user.uid, role })
        // });

        console.log(`User created with role: ${role} (will be set via backend in production)`);

        // For now, store role in localStorage as temporary solution
        // In production, this should be done via backend with Admin SDK
        localStorage.setItem(`user_role_${userCredential.user.uid}`, role);

        // Refresh the user to get the updated profile
        await refreshUser();
      } catch (err: any) {
        console.error('Signup error:', err);
        
        // Handle specific Firebase auth errors
        switch (err.code) {
          case 'auth/email-already-in-use':
            setError('This email is already registered. Please login instead.');
            break;
          case 'auth/invalid-email':
            setError('Invalid email address format.');
            break;
          case 'auth/operation-not-allowed':
            setError('Email/password accounts are not enabled. Please contact support.');
            break;
          case 'auth/weak-password':
            setError('Password is too weak. Please use at least 6 characters.');
            break;
          default:
            setError(err.message || 'Failed to create account. Please try again.');
        }
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [auth]
  );

  /**
   * Sign in existing user with email and password
   */
  const login = useCallback(
    async (email: string, password: string): Promise<void> => {
      try {
        setLoading(true);
        setError(null);

        await signInWithEmailAndPassword(auth, email, password);
        
        // User state will be updated by onAuthStateChanged listener
      } catch (err: any) {
        console.error('Login error:', err);
        
        // Handle specific Firebase auth errors
        switch (err.code) {
          case 'auth/invalid-email':
            setError('Invalid email address format.');
            break;
          case 'auth/user-disabled':
            setError('This account has been disabled. Please contact support.');
            break;
          case 'auth/user-not-found':
            setError('No account found with this email. Please sign up first.');
            break;
          case 'auth/wrong-password':
            setError('Incorrect password. Please try again.');
            break;
          case 'auth/too-many-requests':
            setError('Too many failed login attempts. Please try again later.');
            break;
          default:
            setError(err.message || 'Failed to login. Please try again.');
        }
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [auth]
  );

  /**
   * Sign out current user
   */
  const logout = useCallback(async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      await signOut(auth);
      
      // Clear any local storage data
      if (user) {
        localStorage.removeItem(`user_role_${user.id}`);
      }

      setUser(null);
    } catch (err: any) {
      console.error('Logout error:', err);
      setError(err.message || 'Failed to logout. Please try again.');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [auth, user]);

  /**
   * Send password reset email
   */
  const resetPassword = useCallback(
    async (email: string): Promise<void> => {
      try {
        setLoading(true);
        setError(null);

        await sendPasswordResetEmail(auth, email);
        
        console.log('Password reset email sent');
      } catch (err: any) {
        console.error('Password reset error:', err);
        
        switch (err.code) {
          case 'auth/invalid-email':
            setError('Invalid email address format.');
            break;
          case 'auth/user-not-found':
            setError('No account found with this email.');
            break;
          default:
            setError(err.message || 'Failed to send reset email. Please try again.');
        }
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [auth]
  );

  /**
   * Update user role
   * In production, this should call backend API with Admin SDK
   */
  const updateUserRole = useCallback(
    async (role: UserRole): Promise<void> => {
      try {
        if (!user) {
          throw new Error('No user logged in');
        }

        setLoading(true);
        setError(null);

        // TODO: Call backend API to update custom claims
        // await fetch('/api/users/update-role', {
        //   method: 'PUT',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify({ uid: user.id, role })
        // });

        // Temporary: store in localStorage
        localStorage.setItem(`user_role_${user.id}`, role);

        // Refresh user to get updated claims
        await refreshUser();
      } catch (err: any) {
        console.error('Update role error:', err);
        setError(err.message || 'Failed to update role. Please try again.');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [user]
  );

  /**
   * Refresh user data from Firebase
   * Useful after updating profile or custom claims
   */
  const refreshUser = useCallback(async (): Promise<void> => {
    try {
      const currentUser = auth.currentUser;
      if (currentUser) {
        // Reload user data from Firebase
        await currentUser.reload();
        const mappedUser = await mapFirebaseUserToUser(currentUser);
        setUser(mappedUser);
      }
    } catch (err) {
      console.error('Error refreshing user:', err);
    }
  }, [auth]);

  const value: AuthContextType = {
    user,
    loading,
    error,
    login,
    signup,
    logout,
    resetPassword,
    updateUserRole,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
