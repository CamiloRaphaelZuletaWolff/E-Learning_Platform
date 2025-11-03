/**
 * Users Service
 * 
 * Handles all user-related business logic and database operations.
 * Works in conjunction with Firebase Auth for authentication.
 */

import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument, UserRole } from '../database/schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { setCustomClaims } from '../config/firebase.config';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  /**
   * Create a new user profile
   * Called after Firebase authentication signup
   */
  async create(createUserDto: CreateUserDto): Promise<User> {
    try {
      // Check if user already exists
      const existingUser = await this.userModel.findOne({
        firebaseUid: createUserDto.firebaseUid,
      });

      if (existingUser) {
        throw new ConflictException('User profile already exists');
      }

      // Create user profile
      const newUser = new this.userModel({
        ...createUserDto,
        isActive: true,
        lastLoginAt: new Date(),
      });

      const savedUser = await newUser.save();

      // Set custom claims in Firebase
      try {
        await setCustomClaims(createUserDto.firebaseUid, {
          role: createUserDto.role,
        });
      } catch (error) {
        console.error('Failed to set custom claims:', error.message);
        // Don't throw error here, user profile is created
      }

      return savedUser.toJSON();
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new BadRequestException('Failed to create user profile');
    }
  }

  /**
   * Find all users (admin only)
   */
  async findAll(filters?: {
    role?: UserRole;
    isActive?: boolean;
    search?: string;
  }): Promise<User[]> {
    const query: any = {};

    if (filters?.role) {
      query.role = filters.role;
    }

    if (filters?.isActive !== undefined) {
      query.isActive = filters.isActive;
    }

    if (filters?.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: 'i' } },
        { email: { $regex: filters.search, $options: 'i' } },
      ];
    }

    const users = await this.userModel
      .find(query)
      .select('-__v')
      .sort({ createdAt: -1 })
      .exec();

    return users.map(user => user.toJSON());
  }

  /**
   * Find user by Firebase UID
   */
  async findByFirebaseUid(firebaseUid: string): Promise<User> {
    const user = await this.userModel
      .findOne({ firebaseUid })
      .select('-__v')
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user.toJSON();
  }

  /**
   * Find user by email
   */
  async findByEmail(email: string): Promise<User | null> {
    const user = await this.userModel
      .findOne({ email })
      .select('-__v')
      .exec();

    return user ? user.toJSON() : null;
  }

  /**
   * Update user profile
   */
  async update(
    firebaseUid: string,
    updateUserDto: UpdateUserDto,
  ): Promise<User> {
    const user = await this.userModel
      .findOneAndUpdate(
        { firebaseUid },
        { $set: updateUserDto },
        { new: true, runValidators: true },
      )
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user.toJSON();
  }

  /**
   * Update user role (admin only)
   */
  async updateRole(firebaseUid: string, role: UserRole): Promise<User> {
    const user = await this.userModel
      .findOneAndUpdate(
        { firebaseUid },
        { $set: { role } },
        { new: true },
      )
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Update Firebase custom claims
    try {
      await setCustomClaims(firebaseUid, { role });
    } catch (error) {
      console.error('Failed to update custom claims:', error.message);
    }

    return user.toJSON();
  }

  /**
   * Update last login timestamp
   */
  async updateLastLogin(firebaseUid: string): Promise<void> {
    await this.userModel
      .findOneAndUpdate(
        { firebaseUid },
        { $set: { lastLoginAt: new Date() } },
      )
      .exec();
  }

  /**
   * Deactivate user account
   */
  async deactivate(firebaseUid: string): Promise<User> {
    const user = await this.userModel
      .findOneAndUpdate(
        { firebaseUid },
        { $set: { isActive: false } },
        { new: true },
      )
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user.toJSON();
  }

  /**
   * Permanently delete user (admin only, use with caution)
   */
  async remove(firebaseUid: string): Promise<void> {
    const result = await this.userModel
      .deleteOne({ firebaseUid })
      .exec();

    if (result.deletedCount === 0) {
      throw new NotFoundException('User not found');
    }
  }

  /**
   * Get user statistics
   */
  async getUserStats(firebaseUid: string): Promise<{
    enrollmentCount: number;
    completedCourses: number;
    createdCourses?: number;
  }> {
    const user = await this.findByFirebaseUid(firebaseUid);

    // These will be populated with actual data from enrollments/courses
    const stats: any = {
      enrollmentCount: 0,
      completedCourses: 0,
    };

    if (user.role === UserRole.TEACHER || user.role === UserRole.ADMIN) {
      stats.createdCourses = 0;
    }

    return stats;
  }
}
