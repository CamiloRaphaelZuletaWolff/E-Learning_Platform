/**
 * Enrollment Schema
 * 
 * Tracks student enrollments in courses and their progress.
 * Stores which classes have been completed for progress tracking.
 */

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type EnrollmentDocument = Enrollment & Document;

// Progress tracking for individual classes
@Schema({ _id: false })
export class ClassProgress {
  @Prop({ required: true })
  classId: string; // References Class._id within Course.modules

  @Prop({ default: false })
  completed: boolean;

  @Prop()
  completedAt?: Date;

  @Prop({ default: 0 })
  watchedDuration: number; // in seconds

  @Prop()
  lastWatchedAt?: Date;
}

export const ClassProgressSchema = SchemaFactory.createForClass(ClassProgress);

@Schema({ timestamps: true })
export class Enrollment {
  @Prop({ required: true, index: true })
  userUid: string; // Firebase UID of the enrolled student

  @Prop({ required: true, type: Types.ObjectId, ref: 'Course', index: true })
  courseId: Types.ObjectId;

  @Prop({ type: Date, default: Date.now })
  enrolledAt: Date;

  @Prop({ type: [ClassProgressSchema], default: [] })
  progress: ClassProgress[];

  @Prop({ default: 0, min: 0, max: 100 })
  completionPercentage: number;

  @Prop({ default: false })
  isCompleted: boolean;

  @Prop()
  completedAt?: Date;

  @Prop({ default: true })
  isActive: boolean; // Can be set to false if enrollment is cancelled

  @Prop()
  certificate?: string; // Certificate URL (if course is completed)

  // Optional: rating and review
  @Prop({ min: 0, max: 5 })
  rating?: number;

  @Prop()
  review?: string;

  @Prop()
  reviewedAt?: Date;

  // Timestamps (createdAt, updatedAt) added automatically
}

export const EnrollmentSchema = SchemaFactory.createForClass(Enrollment);

// Compound index: one user can only enroll once per course
EnrollmentSchema.index({ userUid: 1, courseId: 1 }, { unique: true });

// Indexes for queries
EnrollmentSchema.index({ userUid: 1, isActive: 1 });
EnrollmentSchema.index({ courseId: 1, isActive: 1 });
EnrollmentSchema.index({ completionPercentage: -1 });

// Virtual: populate course details
EnrollmentSchema.virtual('course', {
  ref: 'Course',
  localField: 'courseId',
  foreignField: '_id',
  justOne: true,
});

// Pre-save hook: Calculate completion percentage
EnrollmentSchema.pre('save', async function (next) {
  if (this.progress && this.progress.length > 0) {
    const completedCount = this.progress.filter(p => p.completed).length;
    const totalCount = this.progress.length;
    this.completionPercentage = Math.round((completedCount / totalCount) * 100);

    // Mark as completed if 100%
    if (this.completionPercentage === 100 && !this.isCompleted) {
      this.isCompleted = true;
      this.completedAt = new Date();
    }
  }
  next();
});

// Transform output
EnrollmentSchema.set('toJSON', {
  virtuals: true,
  transform: function (doc: any, ret: any) {
    ret.id = ret._id.toString();
    if (ret.courseId) {
      ret.courseId = ret.courseId.toString();
    }
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});
