/**
 * Course, Module, and Class Schemas
 * 
 * Course: Main course entity with modules
 * Module: Sections within a course
 * Class: Individual lessons/videos within a module
 * 
 * Uses embedded documents for modules and classes for better performance.
 * Videos are represented by placeholder URLs (AWS S3 integration in future phase).
 */

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CourseDocument = Course & Document;

// ============= Class (Individual Lesson) =============
@Schema({ _id: true })
export class Class {
  @Prop({ type: Types.ObjectId, auto: true })
  _id: Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop()
  description?: string;

  @Prop({ required: true, default: 0 })
  duration: number; // Duration in minutes

  @Prop({ default: '' })
  videoUrl: string; // Placeholder for now, will be S3 URL later

  @Prop({ default: 0 })
  order: number; // Order within the module

  @Prop({ default: true })
  isPublished: boolean;

  @Prop()
  resources?: string[]; // Links to additional resources

  @Prop({ type: Date, default: Date.now })
  createdAt: Date;
}

export const ClassSchema = SchemaFactory.createForClass(Class);

// ============= Module (Course Section) =============
@Schema({ _id: true })
export class Module {
  @Prop({ type: Types.ObjectId, auto: true })
  _id: Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop()
  description?: string;

  @Prop({ default: 0 })
  order: number; // Order within the course

  @Prop({ type: [ClassSchema], default: [] })
  classes: Class[];

  @Prop({ type: Date, default: Date.now })
  createdAt: Date;
}

export const ModuleSchema = SchemaFactory.createForClass(Module);

// ============= Course =============
export enum DifficultyLevel {
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced',
}

export enum CourseCategory {
  WEB_DEVELOPMENT = 'Web Development',
  DATA_SCIENCE = 'Data Science',
  DESIGN = 'Design',
  CLOUD_COMPUTING = 'Cloud Computing',
  MOBILE_DEVELOPMENT = 'Mobile Development',
  ARTIFICIAL_INTELLIGENCE = 'Artificial Intelligence',
  BUSINESS = 'Business',
  MARKETING = 'Marketing',
}

@Schema({ timestamps: true })
export class Course {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true, index: true })
  creatorUid: string; // Firebase UID of teacher who created the course

  @Prop({ required: true })
  creatorName: string; // Denormalized for performance

  @Prop()
  thumbnail?: string; // Course image URL

  @Prop({ 
    required: true, 
    enum: CourseCategory, 
    default: CourseCategory.WEB_DEVELOPMENT,
    index: true 
  })
  category: CourseCategory;

  @Prop({ 
    required: true, 
    enum: DifficultyLevel, 
    default: DifficultyLevel.BEGINNER 
  })
  difficulty: DifficultyLevel;

  @Prop({ type: [ModuleSchema], default: [] })
  modules: Module[];

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ default: 0 })
  price: number; // 0 for free courses

  @Prop({ default: true, index: true })
  isPublished: boolean;

  @Prop({ default: 0 })
  enrollmentCount: number;

  @Prop({ default: 0 })
  rating: number; // Average rating (0-5)

  @Prop({ default: 0 })
  reviewCount: number;

  @Prop()
  language: string;

  @Prop()
  prerequisites?: string[];

  @Prop()
  learningObjectives?: string[];

  // Computed field: total duration (sum of all class durations)
  @Prop({ default: 0 })
  totalDuration: number; // in minutes

  // Timestamps (createdAt, updatedAt) added automatically
}

export const CourseSchema = SchemaFactory.createForClass(Course);

// Indexes for better query performance
CourseSchema.index({ title: 'text', description: 'text', tags: 'text' });
CourseSchema.index({ creatorUid: 1 });
CourseSchema.index({ category: 1, difficulty: 1 });
CourseSchema.index({ isPublished: 1, enrollmentCount: -1 });
CourseSchema.index({ rating: -1 });

// Virtual: enrollment details (populated when needed)
CourseSchema.virtual('enrollments', {
  ref: 'Enrollment',
  localField: '_id',
  foreignField: 'courseId',
});

// Pre-save hook: Calculate total duration
CourseSchema.pre('save', function (next) {
  if (this.modules && this.modules.length > 0) {
    this.totalDuration = this.modules.reduce((total, module) => {
      const moduleDuration = module.classes.reduce((sum, cls) => sum + cls.duration, 0);
      return total + moduleDuration;
    }, 0);
  }
  next();
});

// Transform output
CourseSchema.set('toJSON', {
  virtuals: true,
  transform: function (doc: any, ret: any) {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});
