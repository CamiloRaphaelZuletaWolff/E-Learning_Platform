# 🚀 Quick Start Guide

## Get Started in 3 Steps

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Run Development Server
```bash
npm run dev
```

### Step 3: Open in Browser
Navigate to: **http://localhost:3000**

---

## 🎯 Quick Demo Guide

### Test User Login
Click the **"Log In"** button in the navbar, then use the **Demo Quick Login** buttons:
- **Student** - View enrolled courses and learning progress
- **Teacher** - View created courses and manage content
- **Admin** - Access all courses and admin features

### Browse Courses
1. Click **"Explore Courses"** in the navbar or homepage
2. Use filters on the left sidebar:
   - Search by keyword
   - Filter by category
   - Filter by difficulty level
3. Click any course card to view details

### View Course Details
1. Select a course from the homepage or courses page
2. Explore the tabs:
   - **Overview** - Course description and learning outcomes
   - **Syllabus** - Complete course content structure
   - **Instructor** - Instructor information
   - **Reviews** - Student feedback (placeholder)
3. Click lessons in the sidebar to see video placeholder

### Try the Dashboard
1. Log in with any demo account
2. View role-specific dashboard content
3. See course statistics and progress

---

## 📱 Features to Test

- ✅ Responsive design (resize browser window)
- ✅ Dark mode (uses system preference)
- ✅ Search functionality (navbar search bar)
- ✅ Course filtering and sorting
- ✅ Module expansion/collapse
- ✅ Mobile menu (on small screens)
- ✅ User profile dropdown

---

## 🎨 What's Included in This Frontend

### Pages
- **Homepage** - `/`
- **Course Listing** - `/courses`
- **Course Detail** - `/courses/[id]`
- **Login** - `/login`
- **Sign Up** - `/signup`
- **Dashboard** - `/dashboard` (role-based)

### Components
- Navbar with search
- Footer with links
- Course cards
- Loading spinner
- Module sidebar
- Video player placeholder

### Mock Data
- 6 sample courses
- 3 demo users (student, teacher, admin)
- Course modules and lessons

---

## ⚠️ Important Notes

1. **Data is temporary** - Everything is stored in memory/localStorage
2. **Videos are placeholders** - Actual S3 streaming not yet implemented
3. **Firebase not connected** - Using mock authentication
4. **Backend not implemented** - API calls return mock data

---

## 🔄 Next Phase

After testing the frontend, you can proceed to:
1. Set up Firebase Authentication
2. Build Node.js/Express backend
3. Configure AWS S3 for videos
4. Set up DynamoDB database
5. Deploy to AWS EC2

---

## 📚 Need More Info?

See **FRONTEND_DOCUMENTATION.md** for comprehensive details.

---

**Happy Testing! 🎉**
