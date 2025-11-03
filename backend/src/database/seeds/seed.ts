/**
 * Database Seeding Script
 * 
 * Populates the database with initial data:
 * - Admin user
 * - Sample teachers
 * - Sample students
 * - Sample courses with modules and classes
 * 
 * Run: npm run seed
 */

import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { getFirebaseAuth, setCustomClaims } from '../../config/firebase.config';
import * as admin from 'firebase-admin';
import { Model } from 'mongoose';
import { User, UserDocument, UserRole } from '../schemas/user.schema';
import { Course, CourseDocument, CourseCategory, DifficultyLevel } from '../schemas/course.schema';
import { getModelToken } from '@nestjs/mongoose';

async function seed() {
  console.log('🌱 Starting database seeding...\n');

  const app = await NestFactory.createApplicationContext(AppModule);

  const userModel = app.get<Model<UserDocument>>(getModelToken(User.name));
  const courseModel = app.get<Model<CourseDocument>>(getModelToken(Course.name));

  try {
    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await userModel.deleteMany({});
    await courseModel.deleteMany({});
    console.log('✅ Data cleared\n');

    // Seed Users
    console.log('👥 Creating users...');
    
    const users = [
      {
        firebaseUid: 'admin-seed-001',
        email: 'admin@upb.edu',
        name: 'Admin User',
        role: UserRole.ADMIN,
        emailVerified: true,
        profileImage: 'https://ui-avatars.com/api/?name=Admin+User&background=random',
        bio: 'System administrator with full access',
        isActive: true,
      },
      {
        firebaseUid: 'teacher-seed-001',
        email: 'teacher1@upb.edu',
        name: 'Dr. Sarah Johnson',
        role: UserRole.TEACHER,
        emailVerified: true,
        profileImage: 'https://ui-avatars.com/api/?name=Sarah+Johnson&background=random',
        bio: 'Professor of Computer Science with 10+ years of experience',
        isActive: true,
      },
      {
        firebaseUid: 'teacher-seed-002',
        email: 'teacher2@upb.edu',
        name: 'Prof. Michael Chen',
        role: UserRole.TEACHER,
        emailVerified: true,
        profileImage: 'https://ui-avatars.com/api/?name=Michael+Chen&background=random',
        bio: 'Data Science expert and AI researcher',
        isActive: true,
      },
      {
        firebaseUid: 'student-seed-001',
        email: 'student1@upb.edu',
        name: 'John Doe',
        role: UserRole.STUDENT,
        emailVerified: true,
        profileImage: 'https://ui-avatars.com/api/?name=John+Doe&background=random',
        bio: 'Computer Science student passionate about web development',
        interests: ['Web Development', 'JavaScript', 'React'],
        isActive: true,
      },
      {
        firebaseUid: 'student-seed-002',
        email: 'student2@upb.edu',
        name: 'Jane Smith',
        role: UserRole.STUDENT,
        emailVerified: true,
        profileImage: 'https://ui-avatars.com/api/?name=Jane+Smith&background=random',
        bio: 'Data Science enthusiast learning machine learning',
        interests: ['Data Science', 'Python', 'Machine Learning'],
        isActive: true,
      },
    ];

    for (const userData of users) {
      const user = new userModel(userData);
      await user.save();
      console.log(`   ✅ Created ${userData.role}: ${userData.name} (${userData.email})`);
    }

    console.log('\n📚 Creating courses...');

    // Seed Courses
    const courses = [
      {
        title: 'Complete Web Development Bootcamp',
        description: 'Learn HTML, CSS, JavaScript, React, Node.js, and MongoDB from scratch. Build real-world projects and become a full-stack developer.',
        creatorUid: 'teacher-seed-001',
        creatorName: 'Dr. Sarah Johnson',
        thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&h=400&fit=crop',
        category: CourseCategory.WEB_DEVELOPMENT,
        difficulty: DifficultyLevel.BEGINNER,
        modules: [
          {
            title: 'HTML & CSS Fundamentals',
            description: 'Master the building blocks of web development',
            order: 0,
            classes: [
              {
                title: 'Introduction to HTML',
                description: 'Learn HTML basics and structure',
                duration: 15,
                videoUrl: 'placeholder-video-url',
                order: 0,
                isPublished: true,
                resources: ['https://developer.mozilla.org/en-US/docs/Web/HTML'],
              },
              {
                title: 'CSS Styling Basics',
                description: 'Style your web pages with CSS',
                duration: 20,
                videoUrl: 'placeholder-video-url',
                order: 1,
                isPublished: true,
                resources: ['https://developer.mozilla.org/en-US/docs/Web/CSS'],
              },
              {
                title: 'Responsive Design',
                description: 'Make your websites mobile-friendly',
                duration: 25,
                videoUrl: 'placeholder-video-url',
                order: 2,
                isPublished: true,
              },
            ],
          },
          {
            title: 'JavaScript Programming',
            description: 'Learn modern JavaScript ES6+',
            order: 1,
            classes: [
              {
                title: 'JavaScript Basics',
                description: 'Variables, functions, and control flow',
                duration: 30,
                videoUrl: 'placeholder-video-url',
                order: 0,
                isPublished: true,
              },
              {
                title: 'DOM Manipulation',
                description: 'Interact with web pages using JavaScript',
                duration: 25,
                videoUrl: 'placeholder-video-url',
                order: 1,
                isPublished: true,
              },
            ],
          },
        ],
        tags: ['web development', 'html', 'css', 'javascript', 'react', 'node.js'],
        price: 0,
        isPublished: true,
        language: 'English',
        prerequisites: ['Basic computer skills'],
        learningObjectives: [
          'Build responsive websites',
          'Master JavaScript fundamentals',
          'Create full-stack applications',
        ],
      },
      {
        title: 'Data Science with Python',
        description: 'Master data analysis, visualization, and machine learning with Python. Work with real datasets and build predictive models.',
        creatorUid: 'teacher-seed-002',
        creatorName: 'Prof. Michael Chen',
        thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop',
        category: CourseCategory.DATA_SCIENCE,
        difficulty: DifficultyLevel.INTERMEDIATE,
        modules: [
          {
            title: 'Python for Data Science',
            description: 'Essential Python libraries and tools',
            order: 0,
            classes: [
              {
                title: 'NumPy Fundamentals',
                description: 'Numerical computing with NumPy',
                duration: 20,
                videoUrl: 'placeholder-video-url',
                order: 0,
                isPublished: true,
              },
              {
                title: 'Pandas for Data Analysis',
                description: 'Data manipulation and analysis',
                duration: 30,
                videoUrl: 'placeholder-video-url',
                order: 1,
                isPublished: true,
              },
            ],
          },
          {
            title: 'Machine Learning Basics',
            description: 'Introduction to ML algorithms',
            order: 1,
            classes: [
              {
                title: 'Linear Regression',
                description: 'Predict continuous values',
                duration: 25,
                videoUrl: 'placeholder-video-url',
                order: 0,
                isPublished: true,
              },
            ],
          },
        ],
        tags: ['data science', 'python', 'machine learning', 'pandas', 'numpy'],
        price: 0,
        isPublished: true,
        language: 'English',
        prerequisites: ['Basic Python knowledge'],
        learningObjectives: [
          'Analyze data with Python',
          'Build machine learning models',
          'Visualize insights effectively',
        ],
      },
      {
        title: 'UI/UX Design Masterclass',
        description: 'Learn to design beautiful and user-friendly interfaces. Master Figma, user research, and design principles.',
        creatorUid: 'teacher-seed-001',
        creatorName: 'Dr. Sarah Johnson',
        thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=400&fit=crop',
        category: CourseCategory.DESIGN,
        difficulty: DifficultyLevel.BEGINNER,
        modules: [
          {
            title: 'Design Fundamentals',
            description: 'Core principles of great design',
            order: 0,
            classes: [
              {
                title: 'Color Theory',
                description: 'Understanding color in design',
                duration: 15,
                videoUrl: 'placeholder-video-url',
                order: 0,
                isPublished: true,
              },
              {
                title: 'Typography Basics',
                description: 'Choosing and using fonts',
                duration: 20,
                videoUrl: 'placeholder-video-url',
                order: 1,
                isPublished: true,
              },
            ],
          },
        ],
        tags: ['design', 'ui', 'ux', 'figma', 'user experience'],
        price: 0,
        isPublished: true,
        language: 'English',
        prerequisites: ['None'],
        learningObjectives: [
          'Design professional interfaces',
          'Conduct user research',
          'Master Figma tools',
        ],
      },
      {
        title: 'Advanced React Development',
        description: 'Deep dive into React ecosystem. Learn hooks, context, Redux, Next.js, and advanced patterns.',
        creatorUid: 'teacher-seed-001',
        creatorName: 'Dr. Sarah Johnson',
        thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=400&fit=crop',
        category: CourseCategory.WEB_DEVELOPMENT,
        difficulty: DifficultyLevel.ADVANCED,
        modules: [
          {
            title: 'React Hooks Deep Dive',
            description: 'Master all React hooks',
            order: 0,
            classes: [
              {
                title: 'useState and useEffect',
                description: 'State management basics',
                duration: 25,
                videoUrl: 'placeholder-video-url',
                order: 0,
                isPublished: true,
              },
              {
                title: 'Custom Hooks',
                description: 'Build reusable logic',
                duration: 30,
                videoUrl: 'placeholder-video-url',
                order: 1,
                isPublished: true,
              },
            ],
          },
        ],
        tags: ['react', 'javascript', 'hooks', 'nextjs', 'frontend'],
        price: 0,
        isPublished: true,
        language: 'English',
        prerequisites: ['React basics', 'JavaScript ES6+'],
        learningObjectives: [
          'Master React hooks',
          'Build complex applications',
          'Optimize performance',
        ],
      },
      {
        title: 'Cloud Computing with AWS (Draft)',
        description: 'Learn AWS services including EC2, S3, Lambda, and more. Deploy scalable applications to the cloud.',
        creatorUid: 'teacher-seed-002',
        creatorName: 'Prof. Michael Chen',
        thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&h=400&fit=crop',
        category: CourseCategory.CLOUD_COMPUTING,
        difficulty: DifficultyLevel.INTERMEDIATE,
        modules: [
          {
            title: 'AWS Fundamentals',
            description: 'Introduction to AWS services',
            order: 0,
            classes: [
              {
                title: 'AWS Overview',
                description: 'Understanding cloud computing',
                duration: 20,
                videoUrl: 'placeholder-video-url',
                order: 0,
                isPublished: true,
              },
            ],
          },
        ],
        tags: ['aws', 'cloud', 'devops', 'deployment'],
        price: 0,
        isPublished: false, // Draft course
        language: 'English',
        prerequisites: ['Basic Linux knowledge'],
        learningObjectives: [
          'Deploy applications to AWS',
          'Manage cloud infrastructure',
          'Optimize costs',
        ],
      },
    ];

    for (const courseData of courses) {
      const course = new courseModel(courseData);
      await course.save();
      console.log(`   ✅ Created course: ${course.title} (${course.isPublished ? 'Published' : 'Draft'})`);
    }

    console.log('\n✅ Database seeding completed successfully!\n');
    console.log('📊 Summary:');
    console.log(`   - Users created: ${users.length}`);
    console.log(`   - Courses created: ${courses.length}`);
    console.log('\n💡 Test credentials:');
    console.log('   Admin:   admin@upb.edu');
    console.log('   Teacher: teacher1@upb.edu');
    console.log('   Student: student1@upb.edu');
    console.log('\n⚠️  Note: These are MongoDB profiles only.');
    console.log('   For Firebase auth, you need to create users in Firebase Console.');
    console.log('   Or use the /auth/set-role endpoint after creating Firebase users.\n');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    throw error;
  } finally {
    await app.close();
  }
}

// Run the seed function
seed()
  .then(() => {
    console.log('🎉 Seeding process finished!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Seeding process failed:', error);
    process.exit(1);
  });
