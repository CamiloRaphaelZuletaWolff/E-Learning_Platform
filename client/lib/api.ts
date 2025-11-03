import { Course, ApiResponse, User } from '@/types';
import { mockCourses, mockUsers } from './mockData';

// Simulated delay to mimic API calls
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * API Service Layer
 * This will be replaced with actual API calls to your Node.js backend
 * and AWS services once implemented
 */

// ============= COURSE API =============

/**
 * Fetch all courses
 * TODO: Replace with actual API endpoint: GET /api/courses
 */
export async function getCourses(): Promise<ApiResponse<Course[]>> {
  await delay(500); // Simulate network delay
  
  try {
    // TODO: Replace with actual fetch call
    // const response = await fetch('/api/courses');
    // const data = await response.json();
    
    return {
      success: true,
      data: mockCourses,
      message: 'Courses fetched successfully',
    };
  } catch (error) {
    return {
      success: false,
      error: 'Failed to fetch courses',
    };
  }
}

/**
 * Fetch a single course by ID
 * TODO: Replace with actual API endpoint: GET /api/courses/:id
 */
export async function getCourseById(id: string): Promise<ApiResponse<Course>> {
  await delay(300);
  
  try {
    const course = mockCourses.find(c => c.id === id);
    
    if (!course) {
      return {
        success: false,
        error: 'Course not found',
      };
    }
    
    return {
      success: true,
      data: course,
      message: 'Course fetched successfully',
    };
  } catch (error) {
    return {
      success: false,
      error: 'Failed to fetch course',
    };
  }
}

/**
 * Search courses by query
 * TODO: Replace with actual API endpoint: GET /api/courses/search?q=query
 */
export async function searchCourses(query: string): Promise<ApiResponse<Course[]>> {
  await delay(400);
  
  try {
    const filtered = mockCourses.filter(course =>
      course.title.toLowerCase().includes(query.toLowerCase()) ||
      course.description.toLowerCase().includes(query.toLowerCase()) ||
      course.category.toLowerCase().includes(query.toLowerCase())
    );
    
    return {
      success: true,
      data: filtered,
      message: 'Search completed successfully',
    };
  } catch (error) {
    return {
      success: false,
      error: 'Search failed',
    };
  }
}

/**
 * Filter courses by category
 * TODO: Replace with actual API endpoint: GET /api/courses?category=categoryName
 */
export async function getCoursesByCategory(category: string): Promise<ApiResponse<Course[]>> {
  await delay(300);
  
  try {
    const filtered = mockCourses.filter(course =>
      course.category.toLowerCase() === category.toLowerCase()
    );
    
    return {
      success: true,
      data: filtered,
      message: 'Courses fetched successfully',
    };
  } catch (error) {
    return {
      success: false,
      error: 'Failed to fetch courses by category',
    };
  }
}

// ============= USER API =============

/**
 * Get current user
 * TODO: Integrate with Firebase Auth
 */
export async function getCurrentUser(): Promise<ApiResponse<User>> {
  await delay(200);
  
  try {
    // TODO: Get user from Firebase Auth
    // const auth = getAuth();
    // const firebaseUser = auth.currentUser;
    
    // For now, return null (not logged in)
    return {
      success: true,
      data: undefined,
      message: 'No user logged in',
    };
  } catch (error) {
    return {
      success: false,
      error: 'Failed to get current user',
    };
  }
}

/**
 * Login user
 * TODO: Integrate with Firebase Auth: signInWithEmailAndPassword
 */
export async function loginUser(email: string, password: string): Promise<ApiResponse<User>> {
  await delay(500);
  
  try {
    // TODO: Firebase Auth login
    // const auth = getAuth();
    // const userCredential = await signInWithEmailAndPassword(auth, email, password);
    
    // Mock login - find user by email
    const user = mockUsers.find(u => u.email === email);
    
    if (!user) {
      return {
        success: false,
        error: 'Invalid credentials',
      };
    }
    
    return {
      success: true,
      data: user,
      message: 'Login successful',
    };
  } catch (error) {
    return {
      success: false,
      error: 'Login failed',
    };
  }
}

/**
 * Register new user
 * TODO: Integrate with Firebase Auth: createUserWithEmailAndPassword
 */
export async function registerUser(
  email: string,
  password: string,
  name: string,
  role: 'student' | 'teacher'
): Promise<ApiResponse<User>> {
  await delay(600);
  
  try {
    // TODO: Firebase Auth registration
    // const auth = getAuth();
    // const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    
    const newUser: User = {
      id: `user${Date.now()}`,
      email,
      name,
      role,
      emailVerified: false,
      createdAt: new Date(),
    };
    
    return {
      success: true,
      data: newUser,
      message: 'Registration successful',
    };
  } catch (error) {
    return {
      success: false,
      error: 'Registration failed',
    };
  }
}

/**
 * Logout user
 * TODO: Integrate with Firebase Auth: signOut
 */
export async function logoutUser(): Promise<ApiResponse<null>> {
  await delay(200);
  
  try {
    // TODO: Firebase Auth logout
    // const auth = getAuth();
    // await signOut(auth);
    
    return {
      success: true,
      message: 'Logout successful',
    };
  } catch (error) {
    return {
      success: false,
      error: 'Logout failed',
    };
  }
}

// ============= ENROLLMENT API =============

/**
 * Get enrolled courses for a user
 * TODO: Replace with actual API endpoint: GET /api/enrollments/user/:userId
 */
export async function getEnrolledCourses(userId: string): Promise<ApiResponse<Course[]>> {
  await delay(400);
  
  try {
    // TODO: Fetch from backend
    // For now, return first 3 courses as enrolled
    return {
      success: true,
      data: mockCourses.slice(0, 3),
      message: 'Enrolled courses fetched successfully',
    };
  } catch (error) {
    return {
      success: false,
      error: 'Failed to fetch enrolled courses',
    };
  }
}

/**
 * Enroll in a course
 * TODO: Replace with actual API endpoint: POST /api/enrollments
 */
export async function enrollInCourse(userId: string, courseId: string): Promise<ApiResponse<null>> {
  await delay(500);
  
  try {
    // TODO: Send enrollment request to backend
    return {
      success: true,
      message: 'Successfully enrolled in course',
    };
  } catch (error) {
    return {
      success: false,
      error: 'Failed to enroll in course',
    };
  }
}

// ============= VIDEO STREAMING =============

/**
 * Get video streaming URL from S3
 * TODO: Implement secure signed URL generation for S3 videos
 */
export async function getVideoStreamUrl(videoId: string): Promise<ApiResponse<string>> {
  await delay(300);
  
  try {
    // TODO: Get signed URL from backend
    // const response = await fetch(`/api/videos/${videoId}/stream-url`);
    // const data = await response.json();
    
    // Mock S3 URL
    const mockUrl = `https://example-s3-bucket.amazonaws.com/videos/${videoId}.mp4`;
    
    return {
      success: true,
      data: mockUrl,
      message: 'Video URL generated successfully',
    };
  } catch (error) {
    return {
      success: false,
      error: 'Failed to get video stream URL',
    };
  }
}
