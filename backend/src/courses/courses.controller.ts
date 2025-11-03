/**
 * Courses Controller
 * 
 * Handles HTTP requests for course management.
 * Implements role-based authorization.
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
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { FirebaseAuthGuard } from '../auth/guards/firebase-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../database/schemas/user.schema';
import { CourseCategory, DifficultyLevel } from '../database/schemas/course.schema';

@Controller('courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  /**
   * Create new course (teachers and admins only)
   */
  @Post()
  @UseGuards(FirebaseAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createCourseDto: CreateCourseDto,
    @CurrentUser() user: any,
  ) {
    const course = await this.coursesService.create(
      createCourseDto,
      user.uid,
      user.name,
    );
    return {
      success: true,
      data: course,
      message: 'Course created successfully',
    };
  }

  /**
   * Get all courses (role-based filtering)
   */
  @Get()
  async findAll(
    @Query('category') category?: CourseCategory,
    @Query('difficulty') difficulty?: DifficultyLevel,
    @Query('search') search?: string,
    @Query('isPublished') isPublished?: string,
    @CurrentUser() user?: any,
  ) {
    const filters: any = {};

    if (category) filters.category = category;
    if (difficulty) filters.difficulty = difficulty;
    if (search) filters.search = search;
    if (isPublished !== undefined) filters.isPublished = isPublished === 'true';

    // Add user context if authenticated
    if (user) {
      filters.userRole = user.role;
      filters.userUid = user.uid;
      if (user.role === UserRole.TEACHER) {
        filters.creatorUid = user.uid;
      }
    } else {
      // Public access: only published courses
      filters.isPublished = true;
    }

    const courses = await this.coursesService.findAll(filters);
    return {
      success: true,
      data: courses,
      count: courses.length,
    };
  }

  /**
   * Search courses by text
   */
  @Get('search')
  async search(@Query('q') searchTerm: string) {
    if (!searchTerm) {
      return {
        success: false,
        message: 'Search term is required',
      };
    }

    const courses = await this.coursesService.search(searchTerm);
    return {
      success: true,
      data: courses,
      count: courses.length,
    };
  }

  /**
   * Get featured courses
   */
  @Get('featured')
  async getFeatured(@Query('limit') limit?: string) {
    const courses = await this.coursesService.getFeaturedCourses(
      limit ? parseInt(limit) : 6,
    );
    return {
      success: true,
      data: courses,
    };
  }

  /**
   * Get courses by category
   */
  @Get('category/:category')
  async findByCategory(@Param('category') category: CourseCategory) {
    const courses = await this.coursesService.findByCategory(category);
    return {
      success: true,
      data: courses,
      count: courses.length,
    };
  }

  /**
   * Get course by ID
   */
  @Get(':id')
  async findOne(@Param('id') id: string, @CurrentUser() user?: any) {
    const course = await this.coursesService.findOne(
      id,
      user?.role,
      user?.uid,
    );
    return {
      success: true,
      data: course,
    };
  }

  /**
   * Update course (creator or admin only)
   */
  @Patch(':id')
  @UseGuards(FirebaseAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  async update(
    @Param('id') id: string,
    @Body() updateCourseDto: UpdateCourseDto,
    @CurrentUser() user: any,
  ) {
    const course = await this.coursesService.update(
      id,
      updateCourseDto,
      user.role,
      user.uid,
    );
    return {
      success: true,
      data: course,
      message: 'Course updated successfully',
    };
  }

  /**
   * Toggle publish status
   */
  @Patch(':id/publish')
  @UseGuards(FirebaseAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  async togglePublish(@Param('id') id: string, @CurrentUser() user: any) {
    const course = await this.coursesService.togglePublish(
      id,
      user.role,
      user.uid,
    );
    return {
      success: true,
      data: course,
      message: `Course ${course.isPublished ? 'published' : 'unpublished'} successfully`,
    };
  }

  /**
   * Delete course (creator or admin only)
   */
  @Delete(':id')
  @UseGuards(FirebaseAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string, @CurrentUser() user: any) {
    await this.coursesService.remove(id, user.role, user.uid);
  }
}
