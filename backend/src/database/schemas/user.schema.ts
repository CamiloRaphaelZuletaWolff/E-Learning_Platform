/**
 * User Schema
 * 
 * Stores user profile information linked to Firebase UID.
 * The role field determines authorization level (student, teacher, admin).
 * 
 * Note: Authentication is handled by Firebase.
 * This schema only stores profile data and references.
 */

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

export enum UserRole {
  STUDENT = 'student',
  TEACHER = 'teacher',
  ADMIN = 'admin',
}

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true, index: true })
  firebaseUid: string; // Firebase user ID

  @Prop({ required: true })
  email: string;

  @Prop({ required: true })
  name: string;

  @Prop({ 
    required: true, 
    enum: UserRole, 
    default: UserRole.STUDENT,
    index: true 
  })
  role: UserRole;

  @Prop({ default: false })
  emailVerified: boolean;

  @Prop()
  profileImage?: string;

  @Prop()
  bio?: string;

  @Prop()
  phone?: string;

  @Prop({ type: [String], default: [] })
  interests?: string[];

  @Prop({ default: true })
  isActive: boolean;

  @Prop()
  lastLoginAt?: Date;

  // Timestamps (createdAt, updatedAt) are added automatically by @Schema({ timestamps: true })
}

export const UserSchema = SchemaFactory.createForClass(User);

// Indexes for better query performance
UserSchema.index({ email: 1 });
UserSchema.index({ role: 1 });
UserSchema.index({ isActive: 1 });

// Virtual field: enrollment count (will be populated when needed)
UserSchema.virtual('enrollmentCount', {
  ref: 'Enrollment',
  localField: 'firebaseUid',
  foreignField: 'userUid',
  count: true,
});

// Transform output (remove __v, convert _id to id)
UserSchema.set('toJSON', {
  virtuals: true,
  transform: function (doc: any, ret: any) {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});
