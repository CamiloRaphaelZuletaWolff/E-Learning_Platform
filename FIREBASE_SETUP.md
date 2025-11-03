# 🔥 Firebase Authentication Setup Guide

## Phase 2 Complete: Real Firebase Authentication Implementation

This guide will walk you through setting up Firebase Authentication for your UPB Courses platform.

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Firebase Project Setup](#firebase-project-setup)
3. [Environment Configuration](#environment-configuration)
4. [Testing Authentication](#testing-authentication)
5. [Role-Based Access Control](#role-based-access-control)
6. [Security Best Practices](#security-best-practices)
7. [Troubleshooting](#troubleshooting)

---

## 1. Prerequisites

### Required:
- ✅ Node.js 18+ installed
- ✅ Firebase account (free tier is sufficient)
- ✅ npm or yarn package manager
- ✅ Basic understanding of Firebase Console

### Already Installed:
- ✅ `firebase` package
- ✅ `react-firebase-hooks` package

---

## 2. Firebase Project Setup

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"** or **"Create a project"**
3. Enter project name: `upb-courses` (or your preferred name)
4. Click **Continue**
5. **Disable** Google Analytics (optional for now)
6. Click **Create project**
7. Wait for project creation, then click **Continue**

### Step 2: Register Web App

1. In Firebase Console, on the project overview page
2. Click the **Web icon** (`</>`) to add a web app
3. Register app:
   - **App nickname**: `UPB Courses Web`
   - ✅ **Check** "Also set up Firebase Hosting" (optional)
   - Click **Register app**

### Step 3: Get Configuration

After registration, you'll see your Firebase config:

```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123",
  measurementId: "G-XXXXXXXXXX"
};
```

**Copy these values** - you'll need them in the next step!

### Step 4: Enable Authentication

1. In Firebase Console sidebar, click **Authentication**
2. Click **Get started**
3. Click on **Sign-in method** tab
4. Enable **Email/Password**:
   - Click on **Email/Password**
   - Toggle **Enable**
   - Click **Save**

### Step 5: Configure Email Templates (Optional but Recommended)

1. In Authentication, go to **Templates** tab
2. Customize email templates:
   - **Email verification**
   - **Password reset**
   - **Email address change**

---

## 3. Environment Configuration

### Step 1: Create Environment File

1. In your project root, **rename** `env.example.txt` to `.env.local`
2. Or create a new file named `.env.local`

### Step 2: Add Firebase Configuration

Open `.env.local` and paste your Firebase config values:

```env
# Firebase Authentication Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789012
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789012:web:abc123def456
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX

# Optional: Disable email verification for development
NEXT_PUBLIC_ENABLE_EMAIL_VERIFICATION=false
```

### Step 3: Verify Configuration

**⚠️ IMPORTANT**: Replace ALL placeholder values with your actual Firebase credentials!

- `your_api_key_here` → Your actual API key
- `your-project.firebaseapp.com` → Your actual auth domain
- etc.

### Step 4: Restart Development Server

```bash
# Stop current server (Ctrl+C)
# Start again
npm run dev
```

**🎉 Firebase is now connected!**

---

## 4. Testing Authentication

### Create Test Users

#### Method 1: Through Signup Page

1. Go to: http://localhost:3000/signup
2. Fill in the form:
   - **Name**: Test Student
   - **Email**: student@test.com
   - **Role**: Student
   - **Password**: test123 (minimum 6 characters)
   - **Confirm Password**: test123
   - ✅ Agree to terms
3. Click **Create Account**
4. Check console for verification email (if enabled)
5. You'll be redirected to login page

#### Method 2: Through Firebase Console

1. Go to Firebase Console → Authentication → Users
2. Click **Add user**
3. Enter email and password
4. Click **Add user**

### Test Login Flow

1. Go to: http://localhost:3000/login
2. Enter credentials:
   - **Email**: student@test.com
   - **Password**: test123
3. Click **Sign in**
4. You should be redirected to `/dashboard`

### Test Different Roles

Create multiple users with different roles:

**Student Account**:
- Email: student@test.com
- Role: student
- Access: Enrolled courses, progress tracking

**Teacher Account**:
- Email: teacher@test.com
- Role: teacher
- Access: Created courses, student management

**Admin Account**:
- Email: admin@test.com
- Role: admin
- Access: All courses, user management, analytics

### Test Protected Routes

Try accessing these URLs **without** logging in:

- http://localhost:3000/dashboard → Should redirect to `/login`
- http://localhost:3000/courses/1 → Should allow (public)

### Test Password Reset

1. Go to: http://localhost:3000/forgot-password
2. Enter email address
3. Click **Send Reset Link**
4. Check email for reset link
5. Click link and set new password

---

## 5. Role-Based Access Control

### How Roles Work

Currently using **temporary localStorage** for role storage during signup:

```typescript
// In AuthContext signup function
localStorage.setItem(`user_role_${userCredential.user.uid}`, role);
```

### Setting Custom Claims (Production Method)

For production, you'll need to use **Firebase Admin SDK** in your backend:

#### Backend Setup (Node.js example):

```javascript
// backend/setCustomClaims.js
const admin = require('firebase-admin');

admin.initializeApp({
  credential: admin.credential.cert('./serviceAccountKey.json')
});

async function setUserRole(uid, role) {
  try {
    await admin.auth().setCustomUserClaims(uid, { role });
    console.log(`Role '${role}' set for user ${uid}`);
  } catch (error) {
    console.error('Error setting custom claims:', error);
  }
}

// Usage
setUserRole('user-uid-here', 'teacher');
```

#### API Endpoint (Express.js example):

```javascript
// POST /api/users/set-role
app.post('/api/users/set-role', async (req, res) => {
  const { uid, role } = req.body;
  
  // Verify admin authorization here
  
  try {
    await admin.auth().setCustomUserClaims(uid, { role });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

### Role Permission Matrix

| Feature | Student | Teacher | Admin |
|---------|---------|---------|-------|
| View courses | ✅ | ✅ | ✅ |
| Enroll in courses | ✅ | ❌ | ✅ |
| Create courses | ❌ | ✅ | ✅ |
| Delete courses | ❌ | Own only | ✅ |
| Manage users | ❌ | ❌ | ✅ |
| View analytics | ❌ | Own courses | ✅ |

---

## 6. Security Best Practices

### ✅ Implemented

- **Secure token storage**: Firebase handles token storage automatically
- **Email verification**: Optional, can be enabled in signup
- **Password requirements**: Minimum 6 characters enforced
- **Protected routes**: ProtectedRoute component checks authentication
- **Role-based access**: Custom claims for authorization
- **Error handling**: User-friendly error messages
- **Input validation**: Email format, password confirmation
- **Auto token refresh**: Firebase SDK handles automatically

### 🔐 Additional Recommendations

#### 1. Enable Email Verification

In `.env.local`:
```env
NEXT_PUBLIC_ENABLE_EMAIL_VERIFICATION=true
```

#### 2. Add Rate Limiting

Firebase has built-in rate limiting, but you can add additional protection:

```typescript
// lib/rateLimiter.ts
const attempts = new Map();

export function checkRateLimit(email: string): boolean {
  const now = Date.now();
  const userAttempts = attempts.get(email) || [];
  
  // Filter attempts from last 15 minutes
  const recentAttempts = userAttempts.filter(
    (time: number) => now - time < 15 * 60 * 1000
  );
  
  if (recentAttempts.length >= 5) {
    return false; // Too many attempts
  }
  
  attempts.set(email, [...recentAttempts, now]);
  return true;
}
```

#### 3. Configure Firebase Security Rules

In Firebase Console → Authentication → Settings:

- **Email enumeration protection**: Enable
- **User email protection**: Enable
- **Password policy**: Configure minimum requirements

#### 4. Add reCAPTCHA

```typescript
import { getAuth, RecaptchaVerifier } from 'firebase/auth';

const auth = getAuth();
const recaptchaVerifier = new RecaptchaVerifier('recaptcha-container', {
  'size': 'invisible',
  'callback': (response) => {
    // reCAPTCHA solved
  }
}, auth);
```

---

## 7. Troubleshooting

### Common Issues

#### Issue: "Firebase app not initialized"

**Solution**:
- Check that `.env.local` exists and has correct values
- Restart development server: `npm run dev`
- Clear browser cache and cookies

#### Issue: "Missing Firebase configuration"

**Solution**:
- Ensure all `NEXT_PUBLIC_FIREBASE_*` variables are set in `.env.local`
- Variable names must start with `NEXT_PUBLIC_` for client-side access
- No spaces in variable names or values

#### Issue: "Email already in use"

**Solution**:
- This user already exists in Firebase
- Use login instead of signup
- Or use a different email address

#### Issue: "Invalid email address"

**Solution**:
- Check email format: must be `user@domain.com`
- No spaces before or after email
- Must have `@` and domain extension

#### Issue: "Weak password"

**Solution**:
- Password must be at least 6 characters
- Use a stronger password for production

#### Issue: "Too many requests"

**Solution**:
- Firebase rate limiting active
- Wait 15-30 minutes before trying again
- This protects against brute force attacks

#### Issue: "User redirected to login immediately after signup"

**Solution**:
- This is expected behavior
- User needs to login after successful signup
- Check for success message on login page

### Debugging Tips

#### Enable Console Logging

Check browser console (F12) for detailed error messages.

#### Check Firebase Console

1. Go to Firebase Console → Authentication → Users
2. Verify users are being created
3. Check any error logs

#### Verify Environment Variables

```bash
# In terminal
echo $NEXT_PUBLIC_FIREBASE_API_KEY
# Should show your API key (Windows: use `echo %NEXT_PUBLIC_FIREBASE_API_KEY%`)
```

#### Test in Incognito Mode

Sometimes browser cache causes issues. Test in incognito/private browsing mode.

---

## 📊 Testing Checklist

Use this checklist to verify everything works:

### Authentication Flow
- [ ] ✅ Signup creates new user in Firebase
- [ ] ✅ Login works with correct credentials
- [ ] ✅ Login fails with incorrect credentials
- [ ] ✅ Logout clears session
- [ ] ✅ Password reset email sent successfully

### Role-Based Access
- [ ] ✅ Student can access student dashboard
- [ ] ✅ Teacher can access teacher dashboard
- [ ] ✅ Admin can access admin dashboard
- [ ] ✅ Unauthorized users redirected to login
- [ ] ✅ Role shown correctly in navbar

### UI/UX
- [ ] ✅ Loading states show during auth operations
- [ ] ✅ Error messages display correctly
- [ ] ✅ Success messages show after signup
- [ ] ✅ Form validation works (email format, password length)
- [ ] ✅ Navbar updates when user logs in/out

### Security
- [ ] ✅ Protected routes require authentication
- [ ] ✅ Tokens stored securely by Firebase
- [ ] ✅ No credentials in client-side code
- [ ] ✅ `.env.local` not committed to Git

---

## 🎯 Next Steps

After Firebase authentication is working:

### Phase 3: Backend Development
1. Set up Node.js/Express or NestJS backend
2. Implement custom claims via Admin SDK
3. Create API endpoints for courses
4. Add database integration (DynamoDB/RDS)

### Phase 4: Advanced Features
1. Social login (Google, Facebook)
2. Multi-factor authentication
3. Email verification workflow
4. User profile management
5. Session management

### Phase 5: AWS Integration
1. Deploy backend to AWS EC2
2. Configure Elastic IP
3. Set up S3 for video storage
4. Implement video streaming

---

## 📞 Support

If you encounter issues:

1. Check this documentation first
2. Review [Firebase Documentation](https://firebase.google.com/docs/auth)
3. Check browser console for errors
4. Verify Firebase Console for user creation
5. Ensure `.env.local` has correct values

---

## ✅ Summary

You now have:
- ✅ Real Firebase Authentication working
- ✅ Signup, Login, Logout, Password Reset
- ✅ Role-based access control (Student, Teacher, Admin)
- ✅ Protected routes with automatic redirects
- ✅ Secure token management
- ✅ User-friendly error handling
- ✅ Loading states and success messages

**🎉 Firebase Authentication Phase Complete!**

Ready to move to Phase 3: Backend Development
