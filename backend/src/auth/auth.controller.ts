/**
 * Auth Controller
 * 
 * Handles authentication-related endpoints.
 * Primarily for setting custom claims and role management.
 */

import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FirebaseAuthGuard } from './guards/firebase-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/roles.decorator';
import { UserRole } from '../database/schemas/user.schema';
import { setCustomClaims } from '../config/firebase.config';
import { UsersService } from '../users/users.service';

class SetRoleDto {
  uid: string;
  role: UserRole;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * Set custom claims for a user (admin only)
   * This is used to assign roles to users
   */
  @Post('set-role')
  @UseGuards(FirebaseAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  async setRole(@Body() setRoleDto: SetRoleDto) {
    try {
      // Set custom claims in Firebase
      await setCustomClaims(setRoleDto.uid, { role: setRoleDto.role });

      // Update role in database
      await this.usersService.updateRole(setRoleDto.uid, setRoleDto.role);

      return {
        success: true,
        message: `Role '${setRoleDto.role}' set successfully for user ${setRoleDto.uid}`,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Failed to set role',
      };
    }
  }

  /**
   * Health check for auth service
   */
  @Post('verify')
  @UseGuards(FirebaseAuthGuard)
  @HttpCode(HttpStatus.OK)
  async verifyToken() {
    return {
      success: true,
      message: 'Token is valid',
    };
  }
}
