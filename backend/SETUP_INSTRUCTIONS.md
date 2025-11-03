# Backend Setup Instructions - Part 3

## Prerequisites

- Node.js 18+ installed
- MongoDB installed locally OR Docker
- Firebase project with Admin SDK credentials

---

## Step 1: Install Dependencies

Run the following command in the `backend/` directory:

```bash
npm install @nestjs/mongoose mongoose @nestjs/config firebase-admin class-validator class-transformer @nestjs/throttler
```

### What each dependency does:
- `@nestjs/mongoose` + `mongoose`: MongoDB integration
- `@nestjs/config`: Environment variable management
- `firebase-admin`: Firebase Admin SDK for token verification
- `class-validator` + `class-transformer`: DTO validation
- `@nestjs/throttler`: Rate limiting protection

---

## Step 2: Set Up MongoDB

### Option A: Using Docker (Recommended)

```bash
# Pull MongoDB image
docker pull mongo:latest

# Run MongoDB container
docker run -d \ --name mongodb-upb \ -p 27017:27017 \ -e MONGO_INITDB_ROOT_USERNAME=admin \ -e MONGO_INITDB_ROOT_PASSWORD=admin123 \ -v mongodb_data:/data/db \ mongo:latest
```

Your MongoDB will be running at: `mongodb://admin:admin123@localhost:27017`

### Option B: Using Local MongoDB Installation

1. Download MongoDB Community Server from: https://www.mongodb.com/try/download/community
2. Install and start MongoDB service
3. MongoDB will run at: `mongodb://localhost:27017`

### Verify MongoDB is Running

```bash
# Using Docker
docker exec -it mongodb-upb mongosh -u admin -p admin123

# Or using local installation
mongosh
```

---

## Step 3: Get Firebase Admin SDK Credentials

1. Go to [Firebase Console](https://console.firebase.com/)
2. Select your project
3. Click on ⚙️ (Settings) → Project Settings
4. Go to **Service Accounts** tab
5. Click **Generate New Private Key**
6. Download the JSON file
7. Rename it to `firebase-service-account.json`
8. Place it in `backend/` directory (it's gitignored)

---

## Step 4: Configure Environment Variables

Create `.env` file in `backend/` directory:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://admin:admin123@localhost:27017/upb-courses?authSource=admin

# Firebase Admin SDK
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour-Private-Key-Here\n-----END PRIVATE KEY-----\n"

# Alternative: Use service account file path
FIREBASE_SERVICE_ACCOUNT_PATH=./firebase-service-account.json

# CORS Configuration
CORS_ORIGIN=http://localhost:3000

# JWT Configuration (optional for future use)
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRATION=7d

# Rate Limiting
THROTTLE_TTL=60
THROTTLE_LIMIT=10
```

**Important Notes:**
- Replace `your-project-id` with your actual Firebase project ID
- For `FIREBASE_PRIVATE_KEY`, copy from the downloaded JSON (keep the quotes and newlines as `\n`)
- Or use `FIREBASE_SERVICE_ACCOUNT_PATH` to point to the JSON file

---

## Step 5: Set Admin Role for Initial User

Since custom claims must be set server-side, we'll create an endpoint to set roles.

**For Initial Setup:**

After starting the backend, use this endpoint to set your first admin:

```bash
# POST http://localhost:3001/auth/set-role
# Headers: Authorization: Bearer <firebase-id-token>
# Body: { "uid": "firebase-user-uid", "role": "admin" }
```

Or use the seeding script (covered later).

---

## Step 6: Start the Backend

```bash
# Development mode with hot reload
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

Backend will run at: `http://localhost:3001`

---

## Step 7: Test the Setup

### Check Health
```bash
curl http://localhost:3001
# Should return: {"message": "UPB Courses API is running"}
```

### Test Database Connection
The app will log MongoDB connection status on startup.

### Test Firebase Auth
1. Get a Firebase ID token from your frontend (after login)
2. Use it to test protected endpoints:

```bash
curl -H "Authorization: Bearer YOUR_FIREBASE_TOKEN" \
  http://localhost:3001/users/profile
```

---

## Step 8: Seed Initial Data (Optional)

**Prerequisites**: MongoDB must be running and backend .env configured

```bash
npm run seed
```

This will create:
- 1 Admin user
- 2 Teachers (Dr. Sarah Johnson, Prof. Michael Chen)
- 2 Students (John Doe, Jane Smith)
- 5 Sample courses (4 published, 1 draft)
  - Complete Web Development Bootcamp
  - Data Science with Python
  - UI/UX Design Masterclass
  - Advanced React Development
  - Cloud Computing with AWS (draft)

**⚠️ Warning**: This command will DELETE all existing users and courses before seeding!

**Note**: Seeds only create MongoDB profiles, not Firebase users. For authentication testing, you need to:
1. Create matching users in Firebase Console, or
2. Use the `/auth/set-role` endpoint after creating Firebase users

See `src/database/seeds/README.md` for detailed information.

---

## Common Issues & Solutions

### Issue: MongoDB Connection Failed

**Solution:**
- Check if MongoDB is running: `docker ps` or `mongosh`
- Verify connection string in `.env`
- Check firewall settings

### Issue: Firebase Token Verification Failed

**Solution:**
- Ensure service account JSON is correct
- Check that `FIREBASE_PROJECT_ID` matches your project
- Verify the ID token is not expired (1 hour lifetime)

### Issue: CORS Errors

**Solution:**
- Update `CORS_ORIGIN` in `.env` to match your frontend URL
- Restart backend after changing `.env`

### Issue: Port Already in Use

**Solution:**
```bash
# Find process using port 3001
lsof -i :3001  # Mac/Linux
netstat -ano | findstr :3001  # Windows

# Kill the process or change PORT in .env
```

---

## Project Structure

```
backend/
├── src/
│   ├── auth/              # Firebase authentication
│   │   ├── guards/        # Auth & role guards
│   │   ├── decorators/    # Custom decorators
│   │   └── strategies/    # Auth strategies
│   ├── users/             # User management
│   │   ├── dto/           # Data transfer objects
│   │   ├── schemas/       # Mongoose schemas
│   │   └── users.service.ts
│   ├── courses/           # Course management
│   │   ├── dto/
│   │   ├── schemas/
│   │   └── courses.service.ts
│   ├── enrollments/       # Enrollment management
│   ├── common/            # Shared utilities
│   │   ├── filters/       # Exception filters
│   │   └── interceptors/  # Request/response interceptors
│   ├── config/            # Configuration
│   │   ├── database.config.ts
│   │   └── firebase.config.ts
│   └── main.ts            # Application entry point
├── .env                   # Environment variables (gitignored)
├── .env.example           # Environment template
└── package.json
```

---

## Next Steps

After backend is running:

1. **Test APIs with Postman:**
   - Import the API collection (will be provided)
   - Test authentication flow
   - Test CRUD operations

2. **Connect Frontend:**
   - Update frontend API base URL to `http://localhost:3001`
   - Test login → API calls → data display

3. **Phase 4 Preview:**
   - AWS S3 integration for video storage
   - Video upload/streaming functionality
   - AWS RDS/DynamoDB (if needed)

---

## Development Workflow

1. Make changes to source files
2. Backend auto-reloads (in dev mode)
3. Test with Postman or frontend
4. Check logs in terminal
5. Commit changes to Git

---

**🎉 Setup complete! Backend is ready for development.**
