# 🧪 Firebase Authentication Testing Guide

## Complete Test Scenarios for Phase 2

This guide provides step-by-step instructions to test all Firebase authentication features.

---

## 🚀 Quick Start Testing

### Prerequisites

1. **Firebase project configured** (see FIREBASE_SETUP.md)
2. **`.env.local` file created** with Firebase credentials
3. **Development server running**:
   ```bash
   npm run dev
   ```
4. **Browser open** at: http://localhost:3000

---

## Test Scenario 1: User Signup (Student)

### Objective
Verify that new users can create student accounts successfully.

### Steps

1. Navigate to http://localhost:3000/signup

2. Fill in the signup form:
   - **Full Name**: `John Student`
   - **Email**: `john.student@test.com`
   - **Role**: Select `Learn (Student)`
   - **Password**: `test123456`
   - **Confirm Password**: `test123456`
   - ✅ Check **"I agree to terms"**

3. Click **"Create Account"**

### Expected Results

✅ **Success Indicators**:
- Form submits without errors
- Redirected to `/login` page
- Green success message appears: "Account created successfully! Please check your email..."
- User created in Firebase Console → Authentication → Users

✅ **Firebase Console Check**:
1. Go to Firebase Console
2. Navigate to Authentication → Users
3. Verify `john.student@test.com` is listed
4. Email verification status shows as "Not verified" (if enabled)

### Possible Errors

❌ **"Email already in use"**
- Solution: User already exists, try different email or delete from Firebase Console

❌ **"Weak password"**
- Solution: Password must be at least 6 characters

❌ **"Missing Firebase configuration"**
- Solution: Check `.env.local` file exists with correct values

---

## Test Scenario 2: User Signup (Teacher)

### Objective
Verify that users can create teacher accounts with different role.

### Steps

1. Navigate to http://localhost:3000/signup

2. Fill in the form:
   - **Full Name**: `Jane Teacher`
   - **Email**: `jane.teacher@test.com`
   - **Role**: Select `Teach (Instructor)`
   - **Password**: `teach123456`
   - **Confirm Password**: `teach123456`
   - ✅ Check terms

3. Click **"Create Account"**

### Expected Results

✅ Success message and redirect to login
✅ User created with `teacher` role stored
✅ Can login and see teacher dashboard

---

## Test Scenario 3: User Login

### Objective
Verify that registered users can login successfully.

### Steps

1. Navigate to http://localhost:3000/login

2. Enter credentials:
   - **Email**: `john.student@test.com`
   - **Password**: `test123456`

3. Click **"Sign in"**

### Expected Results

✅ **Success Indicators**:
- Loading spinner appears briefly
- Redirected to `/dashboard`
- Navbar shows user name "John Student"
- Profile dropdown shows role: "student"
- Dashboard shows "Student Dashboard"

✅ **State Management Check**:
- Open browser DevTools (F12)
- Go to Application → Local Storage
- Verify Firebase auth tokens are present
- User state persists on page refresh

### Test Invalid Login

**Wrong Password**:
- Email: `john.student@test.com`
- Password: `wrongpassword`
- Expected: Error message "Incorrect password"

**Non-existent User**:
- Email: `nobody@test.com`
- Password: `anything`
- Expected: Error message "No account found with this email"

---

## Test Scenario 4: Protected Routes

### Objective
Verify that unauthorized users cannot access protected pages.

### Test 4A: Access Dashboard Without Login

1. **Logout** if currently logged in
2. Try to access: http://localhost:3000/dashboard

### Expected Results

✅ Automatically redirected to `/login`
✅ After login, redirected back to `/dashboard`

### Test 4B: Access With Wrong Role

1. Login as **Student** (`john.student@test.com`)
2. Try to manually navigate to admin-only routes (when implemented)

### Expected Results

✅ Redirected to `/unauthorized` page
✅ Message shows: "You don't have permission to access this page"
✅ Current role displayed: "student"

---

## Test Scenario 5: Role-Based Dashboard Views

### Objective
Verify different users see different dashboard content based on role.

### Test 5A: Student Dashboard

1. Login as student
2. Navigate to `/dashboard`

### Expected Results

✅ **Dashboard Header**: "Welcome back, John Student!"
✅ **Role Badge**: "Student Dashboard"
✅ **Stats Cards**:
   - Enrolled Courses
   - Completed
   - Learning Hours
✅ **Course Section**: "My Enrolled Courses"
✅ **Action Button**: "Browse Courses"

### Test 5B: Teacher Dashboard

1. Logout and login as teacher (`jane.teacher@test.com`)
2. Navigate to `/dashboard`

### Expected Results

✅ **Dashboard Header**: "Welcome back, Jane Teacher!"
✅ **Role Badge**: "Teacher Dashboard"
✅ **Stats Cards**:
   - Created Courses
   - Active Students
   - Total Revenue
✅ **Course Section**: "My Created Courses"
✅ **Action Button**: "Create New Course"

### Test 5C: Admin Dashboard (Create Admin User First)

1. Create admin user:
   - Email: `admin@test.com`
   - Role: Admin (will need custom claim or localStorage)

2. Login and check dashboard

### Expected Results

✅ **Dashboard Header**: Shows admin name
✅ **Role Badge**: "Admin Dashboard"
✅ **Stats Cards**: System-wide statistics
✅ **Course Section**: "All Courses"
✅ **Action Button**: "Admin Panel"

---

## Test Scenario 6: Password Reset Flow

### Objective
Verify users can reset forgotten passwords.

### Steps

1. **Logout** from any account

2. Navigate to http://localhost:3000/login

3. Click **"Forgot your password?"**

4. On `/forgot-password` page, enter:
   - **Email**: `john.student@test.com`

5. Click **"Send Reset Link"**

### Expected Results

✅ **Success Indicators**:
- Green success message: "Password reset email sent!"
- Email appears in your inbox (or console if using Firebase Auth Emulator)

✅ **Email Content Check**:
1. Open the reset email
2. Click the reset link
3. Opens Firebase password reset page
4. Enter new password
5. Confirm password changed

✅ **Test New Password**:
1. Return to login page
2. Login with new password
3. Should work successfully

### Test Invalid Email

- Email: `nonexistent@test.com`
- Expected: Error message "No account found with this email"

---

## Test Scenario 7: Logout Functionality

### Objective
Verify users can logout securely.

### Steps

1. **Login** to any account

2. In the navbar, click **profile avatar/name**

3. Click **"Sign Out"** in dropdown menu

### Expected Results

✅ **Success Indicators**:
- Redirected to homepage or login page
- Navbar no longer shows user profile
- "Log In" and "Sign Up" buttons appear again
- Local storage cleared (check DevTools)
- Cannot access protected routes without logging in again

✅ **Session Persistence Check**:
- After logout, try going to `/dashboard`
- Should be redirected to `/login`
- Tokens should be completely cleared

---

## Test Scenario 8: Session Persistence

### Objective
Verify that users stay logged in across page refreshes and browser restarts.

### Test 8A: Page Refresh

1. Login to any account
2. Press `F5` or `Ctrl+R` to refresh page
3. Check if still logged in

### Expected Results

✅ User remains logged in
✅ Dashboard loads correctly
✅ User info persists in navbar

### Test 8B: Browser Restart

1. Login to account
2. Close browser completely
3. Reopen browser
4. Navigate to http://localhost:3000

### Expected Results

✅ User should still be logged in (if "Remember me" was checked)
✅ Firebase persistence settings working

---

## Test Scenario 9: Form Validation

### Objective
Verify all forms validate input correctly.

### Test 9A: Signup Form Validation

Try submitting with:

**Empty Fields**:
- Leave name blank → Error: "Please fill in all fields"

**Invalid Email**:
- Email: `notanemail` → Error: "Please enter a valid email address"

**Password Mismatch**:
- Password: `test123`
- Confirm: `test456`
- Expected: Error: "Passwords do not match"

**Short Password**:
- Password: `12345` (only 5 chars)
- Expected: Error: "Password must be at least 6 characters"

**Terms Not Agreed**:
- Don't check terms box
- Expected: Error: "You must agree to terms"

### Test 9B: Login Form Validation

**Empty Fields**:
- Leave email or password blank
- Expected: Error: "Please fill in all fields"

**Invalid Email Format**:
- Email: `bademail@`
- Expected: Error: "Please enter a valid email address"

---

## Test Scenario 10: Error Handling

### Objective
Verify error messages are user-friendly and helpful.

### Test Different Error Types

**Network Error** (Disconnect internet):
- Try to login
- Expected: Graceful error message, not crash

**Too Many Requests**:
- Try logging in with wrong password 10+ times
- Expected: Error: "Too many failed login attempts. Please try again later."

**User Disabled** (Disable user in Firebase Console):
- Try to login with disabled account
- Expected: Error: "This account has been disabled. Please contact support."

---

## Test Scenario 11: Navbar Integration

### Objective
Verify navbar updates correctly based on auth state.

### Test 11A: Logged Out State

1. Ensure logged out
2. Check navbar

### Expected Results

✅ Shows "Log In" button
✅ Shows "Sign Up" button
✅ Shows "Explore" link
✅ No profile avatar or dropdown

### Test 11B: Logged In State

1. Login to any account
2. Check navbar

### Expected Results

✅ "Log In" and "Sign Up" buttons disappear
✅ User avatar/name appears
✅ Shows "My Courses" link
✅ Profile dropdown works
✅ Dropdown shows:
   - User name
   - Role (capitalized)
   - Dashboard link
   - Profile Settings link
   - Admin Panel link (if admin)
   - Sign Out button

---

## Test Scenario 12: Loading States

### Objective
Verify loading indicators appear during async operations.

### Check Loading Indicators

**During Signup**:
- ✅ Button shows spinning animation
- ✅ Button text changes to "Creating account..."
- ✅ Button is disabled

**During Login**:
- ✅ Spinning animation appears
- ✅ Text changes to "Signing in..."
- ✅ Form cannot be resubmitted

**During Password Reset**:
- ✅ Shows "Sending reset email..."
- ✅ Button disabled during operation

**Page Transitions**:
- ✅ Loading component shows when checking auth state
- ✅ Protected routes show loading before redirect

---

## Test Scenario 13: Responsive Design

### Objective
Verify authentication UI works on all screen sizes.

### Test Different Viewport Sizes

**Desktop (1920x1080)**:
- ✅ Forms centered and readable
- ✅ Navbar fully expanded

**Tablet (768x1024)**:
- ✅ Forms adapt to width
- ✅ Navbar may show hamburger menu

**Mobile (375x667)**:
- ✅ Single column layout
- ✅ Touch-friendly buttons
- ✅ Hamburger menu for navigation
- ✅ Profile dropdown accessible

### Test Touch Interactions

On mobile/touch device:
- ✅ Tap profile avatar opens dropdown
- ✅ Tap outside closes dropdown
- ✅ Form inputs have proper focus states

---

## Test Scenario 14: Browser Compatibility

### Objective
Verify authentication works across different browsers.

### Test Browsers

✅ **Chrome/Edge** (Chromium)
✅ **Firefox**
✅ **Safari** (if on Mac)
✅ **Mobile Safari** (iOS)
✅ **Chrome Mobile** (Android)

### Check Each Browser

1. Signup flow works
2. Login flow works
3. Session persists
4. Logout works
5. No console errors

---

## 🐛 Known Issues & Limitations

### Current Phase (Phase 2)

**Role Assignment**:
- ⚠️ Roles stored in localStorage temporarily
- ⚠️ Not using Firebase Custom Claims yet
- ✅ Will be implemented in Phase 3 with backend

**Email Verification**:
- ⚠️ Optional, can be disabled for development
- ✅ Can be enabled in `.env.local`

**Rate Limiting**:
- ✅ Firebase provides basic rate limiting
- ⚠️ Additional app-level limiting not implemented yet

### Temporary Workarounds

**Setting Role Manually** (Development Only):

```javascript
// In browser console after signup
const uid = 'user-firebase-uid';
const role = 'admin';  // or 'teacher' or 'student'
localStorage.setItem(`user_role_${uid}`, role);

// Then refresh page
location.reload();
```

---

## 📊 Testing Checklist

Print this checklist and mark off as you test:

### Core Authentication
- [ ] Signup creates Firebase user
- [ ] Signup with student role works
- [ ] Signup with teacher role works
- [ ] Login with valid credentials works
- [ ] Login with invalid credentials fails gracefully
- [ ] Logout clears session completely
- [ ] Password reset email sent
- [ ] Session persists across page refresh
- [ ] Session persists across browser restart

### Role-Based Access
- [ ] Student sees student dashboard
- [ ] Teacher sees teacher dashboard
- [ ] Admin sees admin dashboard (if created)
- [ ] Protected routes redirect unauthorized users
- [ ] Unauthorized access shows appropriate error page

### Form Validation
- [ ] Empty field validation works
- [ ] Email format validation works
- [ ] Password minimum length enforced
- [ ] Password confirmation works
- [ ] Terms agreement required

### UI/UX
- [ ] Loading states appear during operations
- [ ] Error messages are clear and helpful
- [ ] Success messages show after completion
- [ ] Navbar updates on login/logout
- [ ] Profile dropdown shows correct info
- [ ] Forms are responsive on mobile

### Error Handling
- [ ] Network errors handled gracefully
- [ ] Firebase errors show user-friendly messages
- [ ] Rate limiting works (after many attempts)
- [ ] Invalid email shows appropriate error
- [ ] Wrong password shows appropriate error

---

## 🎯 Performance Benchmarks

### Expected Performance

**Signup Time**: < 2 seconds
**Login Time**: < 1 second
**Logout Time**: < 0.5 seconds
**Password Reset**: < 1 second
**Page Load (authenticated)**: < 2 seconds

### If Performance is Slow

1. Check internet connection
2. Verify Firebase region is closest to you
3. Check browser console for errors
4. Clear browser cache
5. Restart development server

---

## ✅ Testing Complete!

Once all scenarios pass:

1. ✅ Firebase Authentication is fully functional
2. ✅ Role-based access control working
3. ✅ UI/UX is smooth and responsive
4. ✅ Error handling is robust
5. ✅ Ready for Phase 3: Backend Development

---

## 📞 Reporting Issues

If tests fail:

1. Note the exact error message
2. Check browser console (F12) for details
3. Verify Firebase Console shows user creation
4. Check `.env.local` configuration
5. Review FIREBASE_SETUP.md for troubleshooting

---

**🎉 Happy Testing!**
