# ⚡ Quick Start: Firebase Authentication

## 🚀 5-Minute Setup

### 1. Create Firebase Project (2 min)
```
1. Go to: https://console.firebase.google.com/
2. Click "Add project"
3. Name: "upb-courses"
4. Disable Analytics (optional)
5. Click "Create project"
```

### 2. Enable Authentication (1 min)
```
1. In Firebase Console → Authentication
2. Click "Get started"
3. Enable "Email/Password"
4. Click "Save"
```

### 3. Get Firebase Config (1 min)
```
1. Project Overview → Project Settings
2. Scroll to "Your apps" → Web app (</> icon)
3. Copy the firebaseConfig values
```

### 4. Configure Environment (1 min)
```bash
# Create .env.local file in project root
# Paste your Firebase config:

NEXT_PUBLIC_FIREBASE_API_KEY=your_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

### 5. Start Development Server
```bash
npm run dev
# Open: http://localhost:3000
```

---

## ✅ Test It Works

### Create Test User:
1. Go to: http://localhost:3000/signup
2. Fill form:
   - Name: "Test Student"
   - Email: "test@student.com"
   - Role: "Student"
   - Password: "test123456"
3. Click "Create Account"

### Login:
1. Go to: http://localhost:3000/login
2. Enter: test@student.com / test123456
3. Click "Sign in"
4. Should see Dashboard!

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| `contexts/AuthContext.tsx` | Auth state management |
| `lib/firebase.ts` | Firebase configuration |
| `components/ProtectedRoute.tsx` | Route protection |
| `app/login/page.tsx` | Login page |
| `app/signup/page.tsx` | Signup page |
| `app/dashboard/page.tsx` | Protected dashboard |

---

## 🔑 Features Available

✅ User Signup (Student/Teacher roles)  
✅ User Login  
✅ User Logout  
✅ Password Reset  
✅ Protected Routes  
✅ Role-Based Dashboards  
✅ Session Persistence  
✅ Error Handling  
✅ Form Validation  

---

## 📚 Full Documentation

- **Setup Guide**: FIREBASE_SETUP.md
- **Testing Guide**: FIREBASE_TESTING_GUIDE.md
- **Phase Summary**: PHASE2_COMPLETE.md

---

## 🐛 Quick Troubleshooting

**"Firebase app not initialized"**  
→ Check `.env.local` exists with correct values

**"Email already in use"**  
→ User exists, try different email

**"Weak password"**  
→ Use at least 6 characters

**Server won't start**  
→ Delete `.next` folder, run `npm run dev` again

---

## ✨ What's Next?

Phase 3: Backend Development
- Node.js/Express API
- Firebase Admin SDK for roles
- Database integration (DynamoDB/RDS)
- Course management endpoints

---

**🎉 You're Ready! Start Testing!**
