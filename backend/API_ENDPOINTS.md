# 📡 API Endpoints Reference

Complete reference for all UPB Courses Backend APIs.

**Base URL**: `http://localhost:3001`

---

## 🔐 Authentication

All protected endpoints require Firebase ID token in the Authorization header:

```http
Authorization: Bearer <firebase-id-token>
```

**Roles**:
- `student` - Can view published courses, enroll
- `teacher` - Can create/edit own courses
- `admin` - Full access to all resources

---

## 1️⃣ Root Endpoints

### Get API Info
```http
GET /
```

**Response**:
```json
{
  "message": "UPB Courses API is running",
  "version": "1.0.0",
  "endpoints": {
    "users": "/users",
    "courses": "/courses",
    "auth": "/auth"
  }
}
```

### Health Check
```http
GET /health
```

**Response**:
```json
{
  "status": "healthy",
  "timestamp": "2024-11-03T16:00:00.000Z",
  "uptime": 123.45,
  "environment": "development",
  "nodeVersion": "v18.0.0"
}
```

---

## 2️⃣ Auth Endpoints (`/auth`)

### Set User Role (Admin Only)
```http
POST /auth/set-role
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "uid": "firebase-user-uid",
  "role": "admin"  // or "teacher" or "student"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Role 'admin' set successfully for user abc123"
}
```

### Verify Token
```http
POST /auth/verify
Authorization: Bearer <firebase-token>
```

**Response**:
```json
{
  "success": true,
  "message": "Token is valid"
}
```

---

## 3️⃣ User Endpoints (`/users`)

### Create User Profile
```http
POST /users
Content-Type: application/json

{
  "firebaseUid": "abc123",
  "email": "student@test.com",
  "name": "Test Student",
  "role": "student",
  "profileImage": "https://...",  // optional
  "bio": "Bio text",               // optional
  "phone": "+1234567890"           // optional
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "6543210abcdef",
    "firebaseUid": "abc123",
    "email": "student@test.com",
    "name": "Test Student",
    "role": "student",
    "emailVerified": false,
    "isActive": true,
    "createdAt": "2024-11-03T16:00:00.000Z",
    "updatedAt": "2024-11-03T16:00:00.000Z"
  },
  "message": "User profile created successfully"
}
```

### Get All Users (Admin Only)
```http
GET /users?role=student&isActive=true&search=john
Authorization: Bearer <admin-token>
```

**Query Parameters**:
- `role` - Filter by role (student/teacher/admin)
- `isActive` - Filter by active status (true/false)
- `search` - Search by name or email

**Response**:
```json
{
  "success": true,
  "data": [...],
  "count": 10
}
```

### Get Current User Profile
```http
GET /users/profile
Authorization: Bearer <firebase-token>
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "6543210abcdef",
    "firebaseUid": "abc123",
    "email": "student@test.com",
    "name": "Test Student",
    "role": "student",
    "profileImage": null,
    "bio": null,
    "interests": [],
    "isActive": true,
    "emailVerified": false,
    "lastLoginAt": "2024-11-03T16:00:00.000Z",
    "createdAt": "2024-11-03T16:00:00.000Z",
    "updatedAt": "2024-11-03T16:00:00.000Z"
  }
}
```

### Get User by Firebase UID
```http
GET /users/:firebaseUid
Authorization: Bearer <firebase-token>
```

**Authorization**: Own profile or admin only

### Update Current User Profile
```http
PATCH /users/profile
Authorization: Bearer <firebase-token>
Content-Type: application/json

{
  "name": "Updated Name",
  "bio": "New bio text",
  "interests": ["web development", "AI"]
}
```

**Response**:
```json
{
  "success": true,
  "data": { ... },
  "message": "Profile updated successfully"
}
```

### Update User by UID
```http
PATCH /users/:firebaseUid
Authorization: Bearer <firebase-token>
Content-Type: application/json

{ ... }
```

**Authorization**: Own profile or admin only

### Update User Role (Admin Only)
```http
PATCH /users/:firebaseUid/role
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "role": "teacher"
}
```

**Response**:
```json
{
  "success": true,
  "data": { ... },
  "message": "User role updated successfully"
}
```

### Deactivate User (Admin Only)
```http
PATCH /users/:firebaseUid/deactivate
Authorization: Bearer <admin-token>
```

### Delete User (Admin Only)
```http
DELETE /users/:firebaseUid
Authorization: Bearer <admin-token>
```

**Response**: `204 No Content`

### Get User Statistics
```http
GET /users/:firebaseUid/stats
Authorization: Bearer <firebase-token>
```

**Authorization**: Own stats or admin only

**Response**:
```json
{
  "success": true,
  "data": {
    "enrollmentCount": 5,
    "completedCourses": 2,
    "createdCourses": 3  // Only for teachers/admins
  }
}
```

---

## 4️⃣ Course Endpoints (`/courses`)

### Create Course (Teacher/Admin Only)
```http
POST /courses
Authorization: Bearer <teacher-or-admin-token>
Content-Type: application/json

{
  "title": "Introduction to Web Development",
  "description": "Learn HTML, CSS, and JavaScript from scratch",
  "thumbnail": "https://...",
  "category": "Web Development",
  "difficulty": "Beginner",
  "modules": [
    {
      "title": "HTML Basics",
      "description": "Learn HTML fundamentals",
      "order": 0,
      "classes": [
        {
          "title": "Introduction to HTML",
          "description": "What is HTML?",
          "duration": 10,
          "videoUrl": "placeholder-url",
          "order": 0,
          "resources": ["https://..."]
        }
      ]
    }
  ],
  "tags": ["web", "javascript", "html"],
  "price": 0,
  "language": "English",
  "prerequisites": ["Basic computer skills"],
  "learningObjectives": ["Understand HTML", "Build websites"]
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "6543210abcdef",
    "title": "Introduction to Web Development",
    "description": "...",
    "creatorUid": "abc123",
    "creatorName": "Teacher Name",
    "category": "Web Development",
    "difficulty": "Beginner",
    "modules": [...],
    "tags": ["web", "javascript", "html"],
    "price": 0,
    "isPublished": false,
    "enrollmentCount": 0,
    "rating": 0,
    "reviewCount": 0,
    "totalDuration": 10,
    "createdAt": "2024-11-03T16:00:00.000Z",
    "updatedAt": "2024-11-03T16:00:00.000Z"
  },
  "message": "Course created successfully"
}
```

### Get All Courses
```http
GET /courses?category=Web+Development&difficulty=Beginner&search=javascript&isPublished=true
```

**Query Parameters**:
- `category` - Filter by category
- `difficulty` - Filter by difficulty level
- `search` - Search in title, description, tags
- `isPublished` - Filter by published status (admin only)

**Role-Based Filtering**:
- Students: Only see published courses
- Teachers: Only see their own courses
- Admins: See all courses

**Response**:
```json
{
  "success": true,
  "data": [...],
  "count": 15
}
```

### Search Courses
```http
GET /courses/search?q=javascript
```

**Response**:
```json
{
  "success": true,
  "data": [...],
  "count": 5
}
```

### Get Featured Courses
```http
GET /courses/featured?limit=6
```

**Response**:
```json
{
  "success": true,
  "data": [...]
}
```

### Get Courses by Category
```http
GET /courses/category/Web%20Development
```

**Response**:
```json
{
  "success": true,
  "data": [...],
  "count": 20
}
```

### Get Course by ID
```http
GET /courses/:id
Authorization: Bearer <firebase-token>  # Optional for published courses
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "6543210abcdef",
    "title": "Introduction to Web Development",
    "description": "...",
    "creatorUid": "abc123",
    "creatorName": "Teacher Name",
    "thumbnail": "https://...",
    "category": "Web Development",
    "difficulty": "Beginner",
    "modules": [
      {
        "_id": "module-id",
        "title": "HTML Basics",
        "description": "...",
        "order": 0,
        "classes": [
          {
            "_id": "class-id",
            "title": "Introduction to HTML",
            "description": "...",
            "duration": 10,
            "videoUrl": "placeholder",
            "order": 0,
            "isPublished": true,
            "resources": ["https://..."],
            "createdAt": "2024-11-03T16:00:00.000Z"
          }
        ],
        "createdAt": "2024-11-03T16:00:00.000Z"
      }
    ],
    "tags": ["web", "javascript"],
    "price": 0,
    "isPublished": true,
    "enrollmentCount": 100,
    "rating": 4.5,
    "reviewCount": 20,
    "language": "English",
    "prerequisites": ["Basic computer skills"],
    "learningObjectives": ["..."],
    "totalDuration": 120,
    "createdAt": "2024-11-03T16:00:00.000Z",
    "updatedAt": "2024-11-03T16:00:00.000Z"
  }
}
```

### Update Course (Creator/Admin Only)
```http
PATCH /courses/:id
Authorization: Bearer <creator-or-admin-token>
Content-Type: application/json

{
  "title": "Updated Title",
  "description": "Updated description",
  "isPublished": true
}
```

**Authorization**: Only course creator or admin can update

**Response**:
```json
{
  "success": true,
  "data": { ... },
  "message": "Course updated successfully"
}
```

### Toggle Publish Status (Creator/Admin Only)
```http
PATCH /courses/:id/publish
Authorization: Bearer <creator-or-admin-token>
```

**Response**:
```json
{
  "success": true,
  "data": { ... },
  "message": "Course published successfully"
}
```

### Delete Course (Creator/Admin Only)
```http
DELETE /courses/:id
Authorization: Bearer <creator-or-admin-token>
```

**Authorization**: Only course creator or admin can delete

**Response**: `204 No Content`

---

## 📋 Data Types

### UserRole
```typescript
enum UserRole {
  STUDENT = 'student',
  TEACHER = 'teacher',
  ADMIN = 'admin'
}
```

### CourseCategory
```typescript
enum CourseCategory {
  WEB_DEVELOPMENT = 'Web Development',
  DATA_SCIENCE = 'Data Science',
  DESIGN = 'Design',
  CLOUD_COMPUTING = 'Cloud Computing',
  MOBILE_DEVELOPMENT = 'Mobile Development',
  ARTIFICIAL_INTELLIGENCE = 'Artificial Intelligence',
  BUSINESS = 'Business',
  MARKETING = 'Marketing'
}
```

### DifficultyLevel
```typescript
enum DifficultyLevel {
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced'
}
```

---

## 🚨 Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Missing or invalid authorization header",
  "error": "Unauthorized"
}
```

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Access denied. Required role(s): admin",
  "error": "Forbidden"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Course not found",
  "error": "Not Found"
}
```

### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "User profile already exists",
  "error": "Conflict"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "error": "Internal Server Error"
}
```

---

## 📝 Testing with cURL

### Create User
```bash
curl -X POST http://localhost:3001/users \
  -H "Content-Type: application/json" \
  -d '{
    "firebaseUid": "abc123",
    "email": "test@example.com",
    "name": "Test User",
    "role": "student"
  }'
```

### Get Courses with Auth
```bash
curl -X GET http://localhost:3001/courses \
  -H "Authorization: Bearer YOUR_FIREBASE_TOKEN"
```

### Create Course
```bash
curl -X POST http://localhost:3001/courses \
  -H "Authorization: Bearer YOUR_TEACHER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Course",
    "description": "Test description",
    "category": "Web Development",
    "difficulty": "Beginner"
  }'
```

---

## 🔗 Postman Collection

Import this JSON into Postman for easy testing:

**Base URL Variable**: `{{baseUrl}}` = `http://localhost:3001`
**Auth Token Variable**: `{{authToken}}` = Your Firebase ID token

---

**📡 API Reference Complete**
