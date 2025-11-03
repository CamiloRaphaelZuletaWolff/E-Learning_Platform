# UPB Courses - Frontend Documentation

## 🎓 Project Overview

This is a simplified online course platform inspired by Coursera, built with modern web technologies. The frontend provides a clean, intuitive interface for students, teachers, and administrators to interact with courses, manage enrollments, and access learning materials.

## 🛠️ Technology Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **State Management**: React Hooks (useState, useEffect)
- **Routing**: Next.js App Router with dynamic routes
- **Image Optimization**: Next.js Image component

## 📁 Project Structure

```
e-learning_plataform/
├── app/
│   ├── layout.tsx              # Root layout with Navbar and Footer
│   ├── page.tsx                # Homepage with featured courses
│   ├── login/
│   │   └── page.tsx            # Login page (Firebase placeholder)
│   ├── signup/
│   │   └── page.tsx            # Signup page (Firebase placeholder)
│   ├── dashboard/
│   │   └── page.tsx            # Role-based dashboard
│   └── courses/
│       ├── page.tsx            # Course listing with filters
│       └── [id]/
│           └── page.tsx        # Course detail with video player
├── components/
│   ├── Navbar.tsx              # Global navigation bar
│   ├── Footer.tsx              # Global footer
│   ├── CourseCard.tsx          # Reusable course card component
│   └── Loading.tsx             # Loading spinner component
├── types/
│   └── index.ts                # TypeScript interfaces and types
├── lib/
│   ├── api.ts                  # API service layer with placeholders
│   └── mockData.ts             # Mock data for development
└── public/                     # Static assets
```

## 🎨 Key Features Implemented

### 1. **Homepage** (`/`)
- Hero section with call-to-action buttons
- Platform statistics display
- Featured courses grid
- Popular categories section
- Responsive design for all screen sizes

### 2. **Authentication Pages**
- **Login** (`/login`)
  - Email/password authentication (Firebase placeholder)
  - Demo quick login buttons for testing (Student, Teacher, Admin)
  - Remember me functionality
  - Forgot password link
  
- **Signup** (`/signup`)
  - User registration form
  - Role selection (Student or Teacher)
  - Password confirmation
  - Terms of service agreement

### 3. **Dashboard** (`/dashboard`)
Role-based views:
- **Student Dashboard**:
  - Enrolled courses display
  - Progress tracking
  - Continue learning section
  - Course statistics
  
- **Teacher Dashboard**:
  - Created courses list
  - Student enrollment numbers
  - Revenue statistics
  - Create new course button
  
- **Admin Dashboard**:
  - All courses overview
  - User management (placeholder)
  - System statistics
  - Admin panel access

### 4. **Course Browsing** (`/courses`)
- Sidebar filters:
  - Search by keyword
  - Filter by category
  - Filter by difficulty level
- Sort options (most popular, newest, rating, price)
- Clear filters functionality
- Responsive course grid

### 5. **Course Detail Page** (`/courses/[id]`)
- Video player section (placeholder for S3 streaming)
- Course information header
  - Title, description, rating
  - Instructor details
  - Price and enroll button
- Tabbed content:
  - Overview (what you'll learn)
  - Syllabus (expandable modules)
  - Instructor information
  - Reviews (placeholder)
- Sidebar module navigation:
  - Expandable/collapsible modules
  - Lesson selection
  - Video duration display
  - Progress tracking (visual indicators)

### 6. **Global Components**
- **Navbar**:
  - Logo and branding
  - Search bar (desktop/mobile)
  - Navigation links
  - User profile menu with role indicator
  - Responsive mobile menu
  
- **Footer**:
  - Company information
  - Quick links (Platform, Support, Connect)
  - Social media links
  - Copyright and settings

## 🔑 User Roles

The application supports three distinct user roles:

1. **Student**
   - Browse and enroll in courses
   - Track learning progress
   - Access enrolled course materials
   - View course videos and resources

2. **Teacher/Instructor**
   - Create and manage courses
   - Upload course content
   - View student enrollments
   - Track course performance

3. **Admin**
   - Access all courses
   - Manage users and content
   - View platform analytics
   - System administration

## 🎯 Design Philosophy

### Coursera-Inspired UI Elements

1. **Clean Layout**: Minimalist design with focus on content
2. **Card-Based Design**: Courses displayed in attractive cards with images
3. **Clear Typography**: Readable fonts with proper hierarchy
4. **Intuitive Navigation**: Easy-to-find menus and clear navigation paths
5. **Progress Indicators**: Visual feedback for user progress
6. **Responsive Design**: Mobile-first approach, works on all devices
7. **Dark Mode Support**: Automatic dark/light theme switching

### Color Scheme
- **Primary**: Blue (#2563eb) - Trust, professionalism
- **Success**: Green (#10b981) - Completion, positive actions
- **Warning**: Yellow (#f59e0b) - Attention, ratings
- **Danger**: Red (#ef4444) - Errors, important actions
- **Neutral**: Gray scales for text and backgrounds

## 🚀 Running the Application Locally

### Prerequisites
- Node.js 18 or higher
- npm or yarn package manager

### Installation & Setup

1. **Navigate to project directory**:
   ```bash
   cd e-learning_plataform
   ```

2. **Install dependencies** (if not already installed):
   ```bash
   npm install
   ```

3. **Run development server**:
   ```bash
   npm run dev
   ```

4. **Open in browser**:
   ```
   http://localhost:3000
   ```

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 🧪 Testing the Application

### Demo Credentials

Use the quick login buttons on the login page or manually enter:

**Student Account**:
- Email: `student@example.com`
- Password: `password`

**Teacher Account**:
- Email: `teacher@example.com`
- Password: `password`

**Admin Account**:
- Email: `admin@example.com`
- Password: `password`

### Test Scenarios

1. **Browse Courses**:
   - Visit homepage → Click "Explore Courses"
   - Use filters to narrow results
   - Click on a course card to view details

2. **User Registration**:
   - Go to `/signup`
   - Fill out form with new user info
   - Select role (Student or Teacher)
   - Submit and get redirected to dashboard

3. **Login & Dashboard**:
   - Go to `/login`
   - Use demo credentials or create account
   - View role-specific dashboard
   - Check enrolled/created courses

4. **Course Details**:
   - Click any course card
   - Explore tabs (Overview, Syllabus, Instructor)
   - Try expanding modules in sidebar
   - Click lessons to "load" video

## 📋 Next Steps (Phase 2+)

### Backend Integration
- [ ] Set up Node.js/Express or NestJS backend
- [ ] Configure DynamoDB or RDS database
- [ ] Implement REST API endpoints
- [ ] Set up AWS S3 for video storage
- [ ] Configure AWS EC2 deployment

### Firebase Authentication
- [ ] Install Firebase SDK
- [ ] Configure Firebase project
- [ ] Implement `signInWithEmailAndPassword`
- [ ] Implement `createUserWithEmailAndPassword`
- [ ] Add social login (Google, Facebook)
- [ ] Set up Firebase security rules

### Video Streaming
- [ ] Integrate video player library (Video.js or React Player)
- [ ] Set up AWS S3 bucket for videos
- [ ] Implement signed URL generation
- [ ] Add video progress tracking
- [ ] Implement adaptive bitrate streaming

### Additional Features
- [ ] Payment integration (Stripe)
- [ ] Real-time course discussions
- [ ] Certificate generation
- [ ] Course ratings and reviews
- [ ] Email notifications
- [ ] Advanced search with Elasticsearch
- [ ] Real-time analytics dashboard
- [ ] Mobile app (React Native)

## 🐛 Known Limitations (Current Phase)

1. **Mock Authentication**: Using localStorage instead of Firebase
2. **Static Data**: Courses are loaded from mock data, not a real API
3. **Video Player**: Placeholder instead of actual video streaming
4. **No Persistence**: Data resets on page refresh
5. **Limited User Management**: No user profile editing
6. **No Payment System**: Course enrollment is free/instant
7. **No Real-time Updates**: No WebSocket connections

## 📚 Code Best Practices Used

1. **TypeScript**: Full type safety across the application
2. **Component Reusability**: Modular components (CourseCard, Loading, etc.)
3. **Clean Architecture**: Separation of concerns (components, types, API layer)
4. **Responsive Design**: Mobile-first approach with Tailwind
5. **Accessibility**: Semantic HTML and ARIA labels
6. **Performance**: Next.js Image optimization, lazy loading
7. **Code Organization**: Logical file structure and naming conventions
8. **Error Handling**: Graceful error states and loading indicators
9. **Security Considerations**: Input validation, XSS prevention
10. **Documentation**: Comprehensive comments and type definitions

## 🔐 Security Considerations for Production

1. **Authentication**: Implement proper JWT or session-based auth
2. **Authorization**: Role-based access control on both frontend and backend
3. **Input Validation**: Sanitize all user inputs
4. **HTTPS**: Use SSL certificates for production
5. **Environment Variables**: Store secrets in .env files (not committed)
6. **CORS**: Configure proper CORS policies
7. **Rate Limiting**: Implement API rate limiting
8. **Content Security Policy**: Set up CSP headers

## 📞 Support & Contact

For questions or issues regarding this frontend implementation, please refer to the project documentation or contact the development team.

---

**Built with ❤️ for UPB Courses Platform**
