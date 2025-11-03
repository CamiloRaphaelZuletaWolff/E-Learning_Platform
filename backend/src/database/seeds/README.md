# Database Seeds

## Overview

This seeding script populates your MongoDB database with initial test data for development and testing purposes.

## What Gets Created

### 👥 Users (5 users)

#### Admin
- **Email**: `admin@upb.edu`
- **Name**: Admin User
- **Role**: admin
- **UID**: `admin-seed-001`

#### Teachers (2)
1. **Dr. Sarah Johnson**
   - Email: `teacher1@upb.edu`
   - UID: `teacher-seed-001`
   - Specialization: Computer Science

2. **Prof. Michael Chen**
   - Email: `teacher2@upb.edu`
   - UID: `teacher-seed-002`
   - Specialization: Data Science

#### Students (2)
1. **John Doe**
   - Email: `student1@upb.edu`
   - UID: `student-seed-001`
   - Interests: Web Development, JavaScript, React

2. **Jane Smith**
   - Email: `student2@upb.edu`
   - UID: `student-seed-002`
   - Interests: Data Science, Python, Machine Learning

### 📚 Courses (5 courses)

1. **Complete Web Development Bootcamp** (Published)
   - Creator: Dr. Sarah Johnson
   - Category: Web Development
   - Difficulty: Beginner
   - Modules: 2
   - Classes: 5
   - Duration: 115 minutes

2. **Data Science with Python** (Published)
   - Creator: Prof. Michael Chen
   - Category: Data Science
   - Difficulty: Intermediate
   - Modules: 2
   - Classes: 3
   - Duration: 75 minutes

3. **UI/UX Design Masterclass** (Published)
   - Creator: Dr. Sarah Johnson
   - Category: Design
   - Difficulty: Beginner
   - Modules: 1
   - Classes: 2
   - Duration: 35 minutes

4. **Advanced React Development** (Published)
   - Creator: Dr. Sarah Johnson
   - Category: Web Development
   - Difficulty: Advanced
   - Modules: 1
   - Classes: 2
   - Duration: 55 minutes

5. **Cloud Computing with AWS** (Draft)
   - Creator: Prof. Michael Chen
   - Category: Cloud Computing
   - Difficulty: Intermediate
   - Modules: 1
   - Classes: 1
   - Duration: 20 minutes
   - Status: Unpublished (for testing draft functionality)

## How to Run

### Prerequisites

1. **MongoDB must be running**
   ```bash
   # Check if MongoDB is running
   docker ps  # If using Docker
   mongosh    # Test connection
   ```

2. **Environment variables configured** (`.env` file with MongoDB URI and Firebase credentials)

3. **Backend dependencies installed**
   ```bash
   npm install
   ```

### Run Seeding

```bash
npm run seed
```

### Expected Output

```
🌱 Starting database seeding...

🗑️  Clearing existing data...
✅ Data cleared

👥 Creating users...
   ✅ Created admin: Admin User (admin@upb.edu)
   ✅ Created teacher: Dr. Sarah Johnson (teacher1@upb.edu)
   ✅ Created teacher: Prof. Michael Chen (teacher2@upb.edu)
   ✅ Created student: John Doe (student1@upb.edu)
   ✅ Created student: Jane Smith (student2@upb.edu)

📚 Creating courses...
   ✅ Created course: Complete Web Development Bootcamp (Published)
   ✅ Created course: Data Science with Python (Published)
   ✅ Created course: UI/UX Design Masterclass (Published)
   ✅ Created course: Advanced React Development (Published)
   ✅ Created course: Cloud Computing with AWS (Draft) (Draft)

✅ Database seeding completed successfully!

📊 Summary:
   - Users created: 5
   - Courses created: 5

💡 Test credentials:
   Admin:   admin@upb.edu
   Teacher: teacher1@upb.edu
   Student: student1@upb.edu

⚠️  Note: These are MongoDB profiles only.
   For Firebase auth, you need to create users in Firebase Console.
   Or use the /auth/set-role endpoint after creating Firebase users.

🎉 Seeding process finished!
```

## Important Notes

### ⚠️ MongoDB Profiles vs Firebase Users

**The seed script only creates MongoDB profiles, NOT Firebase users.**

For complete testing with authentication:

#### Option 1: Manual Firebase Creation
1. Go to Firebase Console → Authentication
2. Create users with the same emails:
   - `admin@upb.edu`
   - `teacher1@upb.edu`
   - `student1@upb.edu`
3. Set roles using backend API:
   ```bash
   curl -X POST http://localhost:3001/auth/set-role \
     -H "Authorization: Bearer ADMIN_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"uid": "firebase-uid", "role": "admin"}'
   ```

#### Option 2: Use Different UIDs
The seeded users have UIDs like `admin-seed-001`, `teacher-seed-001`, etc.

When you create Firebase users, you'll get different UIDs. You can either:
1. Update the seed script with your Firebase UIDs
2. Create new users in the database matching your Firebase UIDs

### 🗑️ Data Clearing

**WARNING**: Running the seed script will:
- Delete ALL existing users from MongoDB
- Delete ALL existing courses from MongoDB
- Create fresh seed data

Only run this on development databases, NEVER in production!

## Testing After Seeding

### Test 1: Verify Users Created

```bash
# Get all users (requires admin token)
curl http://localhost:3001/users \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### Test 2: Verify Courses Created

```bash
# Get all published courses (no auth required)
curl http://localhost:3001/courses
```

Expected: 4 published courses

### Test 3: Verify Draft Course

```bash
# Try to access draft course as student (should fail)
curl http://localhost:3001/courses/COURSE_ID

# Try to access as teacher/admin (should succeed)
curl http://localhost:3001/courses/COURSE_ID \
  -H "Authorization: Bearer TEACHER_TOKEN"
```

### Test 4: Role-Based Access

```bash
# Student trying to create course (should fail with 403)
curl -X POST http://localhost:3001/courses \
  -H "Authorization: Bearer STUDENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title": "Test", "description": "Test", "category": "Web Development", "difficulty": "Beginner"}'

# Teacher creating course (should succeed)
curl -X POST http://localhost:3001/courses \
  -H "Authorization: Bearer TEACHER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title": "Test Course", "description": "Test", "category": "Web Development", "difficulty": "Beginner"}'
```

## Re-running Seeds

You can run the seed script multiple times. Each run will:
1. Clear all existing data
2. Create fresh seed data

This is useful for:
- Resetting your development database
- Testing with clean data
- Recovering from data corruption

## Customizing Seed Data

Edit `seed.ts` to customize:
- User profiles (names, emails, roles)
- Course content (titles, descriptions, modules)
- Number of items created
- Additional data (enrollments, reviews, etc.)

## Troubleshooting

### Error: "Cannot connect to MongoDB"
**Solution**: Ensure MongoDB is running and connection string in `.env` is correct

### Error: "Firebase Admin not initialized"
**Solution**: Check that Firebase service account file exists and path in `.env` is correct

### Error: "Duplicate key error"
**Solution**: The script should clear data first, but if this happens:
```bash
# Manually drop collections
mongosh
use upb-courses
db.users.drop()
db.courses.drop()
```

### Script hangs after "Starting compilation..."
**Solution**: There might be a TypeScript compilation error. Check:
1. All imports are correct
2. No syntax errors in seed.ts
3. Dependencies installed: `npm install`

## Next Steps

After seeding:

1. **Test Backend APIs** using the seeded data
2. **Create matching Firebase users** for authentication testing
3. **Connect Frontend** to display seeded courses
4. **Test role-based access** with different user types

---

**Happy Seeding! 🌱**
