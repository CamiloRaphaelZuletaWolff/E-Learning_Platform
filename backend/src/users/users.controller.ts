/**
 * Users Controller
 * 
 * Handles HTTP requests for user management.
 * All endpoints are protected and require Firebase authentication.
 */

import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { FirebaseAuthGuard } from '../auth/guards/firebase-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../database/schemas/user.schema';

@Controller('users')
@UseGuards(FirebaseAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * Create user profile (called after Firebase signup)
   * Public endpoint - no role required
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createUserDto: CreateUserDto) {
    const user = await this.usersService.create(createUserDto);
    return {
      success: true,
      data: user,
      message: 'User profile created successfully',
    };
  }

  /**
   * Get all users (admin only)
   */
  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  async findAll(
    @Query('role') role?: UserRole,
    @Query('isActive') isActive?: string,
    @Query('search') search?: string,
  ) {
    const filters: any = {};
    
    if (role) filters.role = role;
    if (isActive !== undefined) filters.isActive = isActive === 'true';
    if (search) filters.search = search;

    const users = await this.usersService.findAll(filters);
    return {
      success: true,
      data: users,
      count: users.length,
    };
  }

  /**
   * Get current user's profile
   */
  @Get('profile')
  async getProfile(@CurrentUser() user: any) {
    const profile = await this.usersService.findByFirebaseUid(user.uid);
    return {
      success: true,
      data: profile,
    };
  }

  /**
   * Get user by Firebase UID (admin only or own profile)
   */
  @Get(':firebaseUid')
  async findOne(
    @Param('firebaseUid') firebaseUid: string,
    @CurrentUser() user: any,
  ) {
    // Users can view their own profile, admins can view anyone
    if (user.uid !== firebaseUid && user.role !== UserRole.ADMIN) {
      return {
        success: false,
        message: 'Unauthorized to view this profile',
      };
    }

    const profile = await this.usersService.findByFirebaseUid(firebaseUid);
    return {
      success: true,
      data: profile,
    };
  }

  /**
   * Update current user's profile
   */
  @Patch('profile')
  async updateProfile(
    @CurrentUser() user: any,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    const updatedUser = await this.usersService.update(user.uid, updateUserDto);
    return {
      success: true,
      data: updatedUser,
      message: 'Profile updated successfully',
    };
  }

  /**
   * Update user profile by UID (admin only or own profile)
   */
  @Patch(':firebaseUid')
  async update(
    @Param('firebaseUid') firebaseUid: string,
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser() user: any,
  ) {
    // Users can update their own profile, admins can update anyone
    if (user.uid !== firebaseUid && user.role !== UserRole.ADMIN) {
      return {
        success: false,
        message: 'Unauthorized to update this profile',
      };
    }

    const updatedUser = await this.usersService.update(firebaseUid, updateUserDto);
    return {
      success: true,
      data: updatedUser,
      message: 'Profile updated successfully',
    };
  }

  /**
   * Update user role (admin only)
   */
  @Patch(':firebaseUid/role')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  async updateRole(
    @Param('firebaseUid') firebaseUid: string,
    @Body('role') role: UserRole,
  ) {
    const updatedUser = await this.usersService.updateRole(firebaseUid, role);
    return {
      success: true,
      data: updatedUser,
      message: 'User role updated successfully',
    };
  }

  /**
   * Deactivate user (admin only)
   */
  @Patch(':firebaseUid/deactivate')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  async deactivate(@Param('firebaseUid') firebaseUid: string) {
    const user = await this.usersService.deactivate(firebaseUid);
    return {
      success: true,
      data: user,
      message: 'User deactivated successfully',
    };
  }

  /**
   * Delete user (admin only)
   */
  @Delete(':firebaseUid')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('firebaseUid') firebaseUid: string) {
    await this.usersService.remove(firebaseUid);
  }

  /**
   * Get user statistics
   */
  @Get(':firebaseUid/stats')
  async getUserStats(
    @Param('firebaseUid') firebaseUid: string,
    @CurrentUser() user: any,
  ) {
    // Users can view their own stats, admins can view anyone's
    if (user.uid !== firebaseUid && user.role !== UserRole.ADMIN) {
      return {
        success: false,
        message: 'Unauthorized to view these statistics',
      };
    }

    const stats = await this.usersService.getUserStats(firebaseUid);
    return {
      success: true,
      data: stats,
    };
  }
}
