/**
 * Firebase Authentication Guard
 * 
 * Verifies Firebase ID tokens and attaches user info to request.
 * This guard should be applied to all protected routes.
 * 
 * The token should be sent in the Authorization header as:
 * Authorization: Bearer <firebase-id-token>
 */

import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { verifyIdToken } from '../../config/firebase.config';

@Injectable()
export class FirebaseAuthGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    
    // Extract token from Authorization header
    const authHeader = request.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or invalid authorization header');
    }

    const idToken = authHeader.split('Bearer ')[1];

    if (!idToken) {
      throw new UnauthorizedException('Missing ID token');
    }

    try {
      // Verify token with Firebase Admin SDK
      const decodedToken = await verifyIdToken(idToken);
      
      // Attach user info to request
      request.user = {
        uid: decodedToken.uid,
        email: decodedToken.email,
        emailVerified: decodedToken.email_verified,
        role: decodedToken.role || 'student', // From custom claims
        name: decodedToken.name,
      };

      return true;
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
