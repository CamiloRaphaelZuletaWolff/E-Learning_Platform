/**
 * Courses Service
 * 
 * Handles all course-related business logic and database operations.
 * Implements role-based authorization for CRUD operations.
 */

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Course, CourseDocument, CourseCategory, DifficultyLevel } from '../database/schemas/course.schema';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { UserRole } from '../database/schemas/user.schema';

@Injectable()
export class CoursesService {
  constructor(
    @InjectModel(Course.name) private courseModel: Model<CourseDocument>,
  ) {}

  /**
   * Create a new course (teachers and admins only)
   */
  async create(createCourseDto: CreateCourseDto, creatorUid: string, creatorName: string): Promise<Course> {
    try {
      const newCourse = new this.courseModel({
        ...createCourseDto,
        creatorUid,
        creatorName,
        enrollmentCount: 0,
        rating: 0,
        reviewCount: 0,
        isPublished: false, // Draft by default
      });

      const savedCourse = await newCourse.save();
      return savedCourse.toJSON();
    } catch (error) {
      throw new BadRequestException('Failed to create course');
    }
  }

  /**
   * Get all courses with filters and role-based access
   */
  async findAll(filters: {
    category?: CourseCategory;
    difficulty?: DifficultyLevel;
    search?: string;
    isPublished?: boolean;
    creatorUid?: string;
    userRole?: UserRole;
    userUid?: string;
  }): Promise<Course[]> {
    const query: any = {};

    // Only published courses for students (unless viewing own created courses as teacher)
    if (filters.userRole === UserRole.STUDENT) {
      query.isPublished = true;
    } else if (filters.userRole === UserRole.TEACHER && filters.creatorUid) {
      // Teachers see only their own courses
      query.creatorUid = filters.creatorUid;
    }
    // Admins see all courses

    if (filters.category) {
      query.category = filters.category;
    }

    if (filters.difficulty) {
      query.difficulty = filters.difficulty;
    }

    if (filters.isPublished !== undefined && filters.userRole === UserRole.ADMIN) {
      query.isPublished = filters.isPublished;
    }

    if (filters.search) {
      query.$or = [
        { title: { $regex: filters.search, $options: 'i' } },
        { description: { $regex: filters.search, $options: 'i' } },
        { tags: { $in: [new RegExp(filters.search, 'i')] } },
      ];
    }

    const courses = await this.courseModel
      .find(query)
      .select('-__v')
      .sort({ createdAt: -1 })
      .exec();

    return courses.map(course => course.toJSON());
  }

  /**
   * Get course by ID
   */
  async findOne(id: string, userRole?: UserRole, userUid?: string): Promise<Course> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid course ID');
    }

    const course = await this.courseModel
      .findById(id)
      .select('-__v')
      .exec();

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    // Check if user has permission to view unpublished courses
    if (!course.isPublished) {
      if (userRole === UserRole.STUDENT) {
        throw new ForbiddenException('This course is not published');
      }
      if (userRole === UserRole.TEACHER && course.creatorUid !== userUid) {
        throw new ForbiddenException('You can only view your own unpublished courses');
      }
    }

    return course.toJSON();
  }

  /**
   * Update course
   */
  async update(
    id: string,
    updateCourseDto: UpdateCourseDto,
    userRole: UserRole,
    userUid: string,
  ): Promise<Course> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid course ID');
    }

    const course = await this.courseModel.findById(id).exec();

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    // Authorization: only creator or admin can update
    if (userRole !== UserRole.ADMIN && course.creatorUid !== userUid) {
      throw new ForbiddenException('You can only update your own courses');
    }

    const updatedCourse = await this.courseModel
      .findByIdAndUpdate(
        id,
        { $set: updateCourseDto },
        { new: true, runValidators: true },
      )
      .exec();

    if (!updatedCourse) {
      throw new NotFoundException('Course not found after update');
    }

    return updatedCourse.toJSON();
  }

  /**
   * Delete course (creator or admin only)
   */
  async remove(id: string, userRole: UserRole, userUid: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid course ID');
    }

    const course = await this.courseModel.findById(id).exec();

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    // Authorization: only creator or admin can delete
    if (userRole !== UserRole.ADMIN && course.creatorUid !== userUid) {
      throw new ForbiddenException('You can only delete your own courses');
    }

    await this.courseModel.deleteOne({ _id: id }).exec();
  }

  /**
   * Publish/unpublish course
   */
  async togglePublish(id: string, userRole: UserRole, userUid: string): Promise<Course> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid course ID');
    }

    const course = await this.courseModel.findById(id).exec();

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    // Authorization
    if (userRole !== UserRole.ADMIN && course.creatorUid !== userUid) {
      throw new ForbiddenException('You can only publish/unpublish your own courses');
    }

    course.isPublished = !course.isPublished;
    const updatedCourse = await course.save();

    return updatedCourse.toJSON();
  }

  /**
   * Search courses by text
   */
  async search(searchTerm: string): Promise<Course[]> {
    const courses = await this.courseModel
      .find({
        $text: { $search: searchTerm },
        isPublished: true,
      })
      .select('-__v')
      .sort({ score: { $meta: 'textScore' } })
      .limit(20)
      .exec();

    return courses.map(course => course.toJSON());
  }

  /**
   * Get courses by category
   */
  async findByCategory(category: CourseCategory): Promise<Course[]> {
    const courses = await this.courseModel
      .find({ category, isPublished: true })
      .select('-__v')
      .sort({ enrollmentCount: -1 })
      .exec();

    return courses.map(course => course.toJSON());
  }

  /**
   * Get featured/popular courses
   */
  async getFeaturedCourses(limit: number = 6): Promise<Course[]> {
    const courses = await this.courseModel
      .find({ isPublished: true })
      .select('-__v')
      .sort({ enrollmentCount: -1, rating: -1 })
      .limit(limit)
      .exec();

    return courses.map(course => course.toJSON());
  }

  /**
   * Increment enrollment count
   */
  async incrementEnrollmentCount(courseId: string): Promise<void> {
    await this.courseModel
      .findByIdAndUpdate(courseId, { $inc: { enrollmentCount: 1 } })
      .exec();
  }

  /**
   * Update course rating
   */
  async updateRating(courseId: string, newRating: number): Promise<void> {
    const course = await this.courseModel.findById(courseId).exec();
    
    if (!course) {
      throw new NotFoundException('Course not found');
    }

    const totalRating = course.rating * course.reviewCount;
    const newReviewCount = course.reviewCount + 1;
    const newAverageRating = (totalRating + newRating) / newReviewCount;

    await this.courseModel
      .findByIdAndUpdate(courseId, {
        $set: {
          rating: Math.round(newAverageRating * 10) / 10, // Round to 1 decimal
          reviewCount: newReviewCount,
        },
      })
      .exec();
  }
}
