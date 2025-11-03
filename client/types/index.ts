// User roles for authentication and authorization
export type UserRole = 'student' | 'teacher' | 'admin';

// User interface for authenticated users
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  profileImage?: string;
  emailVerified: boolean;
  createdAt: Date;
}

// Auth context state
export interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string, role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateUserRole: (role: UserRole) => Promise<void>;
  refreshUser: () => Promise<void>;
}

// Firebase custom claims for role-based access
export interface CustomClaims {
  role?: UserRole;
  admin?: boolean;
}

// Course difficulty levels
export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

// Lesson/video within a module
export interface Lesson {
  id: string;
  title: string;
  duration: number; // in minutes
  videoUrl: string; // S3 URL placeholder
  description?: string;
  order: number;
  completed?: boolean;
}

// Module (week/section) containing lessons
export interface Module {
  id: string;
  title: string;
  description?: string;
  order: number;
  lessons: Lesson[];
}

// Course interface
export interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  instructor: {
    id: string;
    name: string;
    profileImage?: string;
  };
  modules: Module[];
  price: number;
  rating: number;
  studentsEnrolled: number;
  duration: number; // total duration in hours
  difficulty: DifficultyLevel;
  category: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

// Enrollment to track student progress
export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  progress: number; // percentage 0-100
  enrolledAt: Date;
  lastAccessedAt: Date;
  completedLessons: string[]; // array of lesson IDs
}

// API Response wrapper for consistency
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
