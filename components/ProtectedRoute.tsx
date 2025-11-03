'use client';

/**
 * Protected Route Component
 * 
 * This component protects routes by checking:
 * 1. If user is authenticated
 * 2. If user has the required role (optional)
 * 3. If user's email is verified (optional)
 * 
 * Features:
 * - Automatic redirect to login if not authenticated
 * - Role-based access control
 * - Loading state during auth check
 * - Graceful error handling
 * - Customizable fallback UI
 */

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types';
import Loading from './Loading';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: UserRole | UserRole[]; // Allow single role or array of roles
  requireEmailVerification?: boolean;
  fallback?: React.ReactNode;
}

export default function ProtectedRoute({
  children,
  requiredRole,
  requireEmailVerification = false,
  fallback,
}: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState<boolean>(false);

  useEffect(() => {
    // Wait for auth to finish loading
    if (loading) {
      return;
    }

    // Check if user is authenticated
    if (!user) {
      // Save the attempted URL to redirect back after login
      sessionStorage.setItem('redirectAfterLogin', pathname);
      router.push('/login');
      return;
    }

    // Check email verification if required
    if (requireEmailVerification && !user.emailVerified) {
      router.push('/verify-email');
      return;
    }

    // Check role if specified
    if (requiredRole) {
      const allowedRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
      
      if (!allowedRoles.includes(user.role)) {
        // User doesn't have required role
        console.warn(`Access denied: User role '${user.role}' is not in allowed roles:`, allowedRoles);
        router.push('/unauthorized');
        return;
      }
    }

    // All checks passed
    setAuthorized(true);
  }, [user, loading, requiredRole, requireEmailVerification, router, pathname]);

  // Show loading state while checking auth
  if (loading) {
    return fallback || <Loading />;
  }

  // Show nothing until authorization is confirmed
  if (!authorized) {
    return fallback || <Loading />;
  }

  // Render protected content
  return <>{children}</>;
}

/**
 * Higher-order component version for convenience
 * Usage: export default withProtectedRoute(MyComponent, { requiredRole: 'admin' });
 */
export function withProtectedRoute<P extends object>(
  Component: React.ComponentType<P>,
  options: Omit<ProtectedRouteProps, 'children'>
) {
  return function ProtectedComponent(props: P) {
    return (
      <ProtectedRoute {...options}>
        <Component {...props} />
      </ProtectedRoute>
    );
  };
}
