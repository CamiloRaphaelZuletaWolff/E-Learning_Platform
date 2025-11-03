/**
 * Roles Decorator
 * 
 * Custom decorator to specify required roles for routes.
 * Usage: @Roles(UserRole.ADMIN, UserRole.TEACHER)
 */

import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../database/schemas/user.schema';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
