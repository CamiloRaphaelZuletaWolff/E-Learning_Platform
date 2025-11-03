'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import Loading from '@/components/Loading';
import { Course, Module, Lesson, User } from '@/types';
import { getCourseById, enrollInCourse } from '@/lib/api';

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = params.id as string;
  
  const [course, setCourse] = useState<Course | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'syllabus' | 'instructor' | 'reviews'>('overview');
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [isEnrolled, setIsEnrolled] = useState(false);

  useEffect(() => {
    const userDataString = localStorage.getItem('user');
    if (userDataString) {
      setUser(JSON.parse(userDataString));
      // TODO: Check if user is actually enrolled via API
      setIsEnrolled(false);
    }

    async function fetchCourse() {
      const response = await getCourseById(courseId);
      
      if (response.success && response.data) {
        setCourse(response.data);
        // Auto-select first lesson if available
        if (response.data.modules.length > 0 && response.data.modules[0].lessons.length > 0) {
          setSelectedLesson(response.data.modules[0].lessons[0]);
          setExpandedModules(new Set([response.data.modules[0].id]));
        }
      } else {
        // Course not found, redirect to courses page
        router.push('/courses');
      }
      
      setLoading(false);
    }

    fetchCourse();
  }, [courseId, router]);

  const toggleModule = (moduleId: string) => {
    const newExpanded = new Set(expandedModules);
    if (newExpanded.has(moduleId)) {
      newExpanded.delete(moduleId);
    } else {
      newExpanded.add(moduleId);
    }
    setExpandedModules(newExpanded);
  };

  const handleEnroll = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    setEnrolling(true);
    const response = await enrollInCourse(user.id, courseId);
    
    if (response.success) {
      setIsEnrolled(true);
      // Auto-play first video
      if (course && course.modules[0]?.lessons[0]) {
        setSelectedLesson(course.modules[0].lessons[0]);
      }
    }
    
    setEnrolling(false);
  };

  if (loading) {
    return <Loading />;
  }

  if (!course) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Video Player Section */}
      <div className="bg-black">
        <div className="max-w-7xl mx-auto">
          <div className="aspect-video bg-gray-900 flex items-center justify-center">
            {selectedLesson ? (
              <div className="w-full h-full flex flex-col items-center justify-center">
                {/* Video Player Placeholder - Will be replaced with actual video player */}
                <div className="text-white text-center p-8">
                  <div className="mb-4">
                    <svg
                      className="w-24 h-24 mx-auto text-gray-400"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-semibold mb-2">{selectedLesson.title}</h3>
                  <p className="text-gray-400 mb-4">Duration: {selectedLesson.duration} minutes</p>
                  <p className="text-sm text-gray-500">
                    Video URL: {selectedLesson.videoUrl}
                  </p>
                  <p className="text-sm text-blue-400 mt-4">
                    TODO: Integrate video player (e.g., Video.js, React Player) with S3 streaming
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center text-white p-8">
                <Image
                  src={course.thumbnail}
                  alt={course.title}
                  width={800}
                  height={450}
                  className="rounded-lg mb-4"
                />
                <h3 className="text-2xl font-semibold">{course.title}</h3>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Course Header */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                    {course.title}
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    {course.description}
                  </p>
                  
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <div className="flex items-center">
                      <svg
                        className="w-5 h-5 text-yellow-400 fill-current mr-1"
                        viewBox="0 0 20 20"
                      >
                        <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                      </svg>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {course.rating.toFixed(1)}
                      </span>
                      <span className="text-gray-600 dark:text-gray-400 ml-1">
                        ({course.studentsEnrolled.toLocaleString()} students)
                      </span>
                    </div>
                    <span className="text-gray-600 dark:text-gray-400">
                      {course.duration} hours
                    </span>
                    <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-xs font-semibold">
                      {course.difficulty}
                    </span>
                  </div>
                </div>
                
                {!isEnrolled && (
                  <div className="ml-4">
                    <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                      {course.price === 0 ? (
                        <span className="text-green-600">Free</span>
                      ) : (
                        `$${course.price}`
                      )}
                    </div>
                    <button
                      onClick={handleEnroll}
                      disabled={enrolling}
                      className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {enrolling ? 'Enrolling...' : 'Enroll Now'}
                    </button>
                  </div>
                )}
              </div>

              {/* Instructor Info */}
              <div className="flex items-center pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="w-12 h-12 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center text-lg font-semibold text-gray-700 dark:text-gray-300">
                  {course.instructor.name.charAt(0)}
                </div>
                <div className="ml-3">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Instructor</p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {course.instructor.name}
                  </p>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
              <div className="border-b border-gray-200 dark:border-gray-700">
                <nav className="flex -mb-px">
                  {(['overview', 'syllabus', 'instructor', 'reviews'] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-6 py-4 text-sm font-medium capitalize ${
                        activeTab === tab
                          ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400'
                          : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </nav>
              </div>

              <div className="p-6">
                {activeTab === 'overview' && (
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                      What you'll learn
                    </h3>
                    <ul className="space-y-2 mb-6">
                      <li className="flex items-start">
                        <svg
                          className="w-5 h-5 text-green-500 mr-2 mt-0.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        <span className="text-gray-700 dark:text-gray-300">
                          Master the fundamentals and advanced concepts
                        </span>
                      </li>
                      <li className="flex items-start">
                        <svg
                          className="w-5 h-5 text-green-500 mr-2 mt-0.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        <span className="text-gray-700 dark:text-gray-300">
                          Build real-world projects from scratch
                        </span>
                      </li>
                      <li className="flex items-start">
                        <svg
                          className="w-5 h-5 text-green-500 mr-2 mt-0.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        <span className="text-gray-700 dark:text-gray-300">
                          Apply best practices and industry standards
                        </span>
                      </li>
                    </ul>

                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                      Course Description
                    </h3>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                      {course.description}
                    </p>
                  </div>
                )}

                {activeTab === 'syllabus' && (
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                      Course Content
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      {course.modules.length} modules • {course.modules.reduce((acc, m) => acc + m.lessons.length, 0)} lessons • {course.duration}h total length
                    </p>
                    <div className="space-y-2">
                      {course.modules.map((module) => (
                        <div
                          key={module.id}
                          className="border border-gray-200 dark:border-gray-700 rounded-lg"
                        >
                          <button
                            onClick={() => toggleModule(module.id)}
                            className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700"
                          >
                            <span className="font-medium text-gray-900 dark:text-white">
                              {module.title}
                            </span>
                            <svg
                              className={`w-5 h-5 text-gray-500 transform transition-transform ${
                                expandedModules.has(module.id) ? 'rotate-180' : ''
                              }`}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 9l-7 7-7-7"
                              />
                            </svg>
                          </button>
                          {expandedModules.has(module.id) && (
                            <div className="px-4 py-2 border-t border-gray-200 dark:border-gray-700">
                              {module.lessons.map((lesson) => (
                                <button
                                  key={lesson.id}
                                  onClick={() => setSelectedLesson(lesson)}
                                  className="w-full py-2 px-2 flex items-center hover:bg-gray-50 dark:hover:bg-gray-700 rounded"
                                >
                                  <svg
                                    className="w-5 h-5 text-gray-400 mr-2"
                                    fill="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path d="M8 5v14l11-7z" />
                                  </svg>
                                  <span className="text-gray-700 dark:text-gray-300 text-left flex-1">
                                    {lesson.title}
                                  </span>
                                  <span className="text-sm text-gray-500">
                                    {lesson.duration}m
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'instructor' && (
                  <div>
                    <div className="flex items-start">
                      <div className="w-20 h-20 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center text-2xl font-semibold text-gray-700 dark:text-gray-300">
                        {course.instructor.name.charAt(0)}
                      </div>
                      <div className="ml-4">
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                          {course.instructor.name}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mt-2">
                          Professional instructor with years of experience in the field.
                          Passionate about teaching and helping students succeed.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'reviews' && (
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                      Student Reviews
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Reviews will be displayed here once implemented.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar - Module Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow sticky top-20">
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Course Content
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {course.modules.length} modules
                </p>
              </div>
              
              <div className="max-h-[600px] overflow-y-auto">
                {course.modules.map((module) => (
                  <div key={module.id} className="border-b border-gray-200 dark:border-gray-700">
                    <button
                      onClick={() => toggleModule(module.id)}
                      className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                      <span className="text-sm font-medium text-gray-900 dark:text-white text-left">
                        {module.title}
                      </span>
                      <svg
                        className={`w-4 h-4 text-gray-500 transform transition-transform flex-shrink-0 ml-2 ${
                          expandedModules.has(module.id) ? 'rotate-180' : ''
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </button>
                    
                    {expandedModules.has(module.id) && (
                      <div className="bg-gray-50 dark:bg-gray-900">
                        {module.lessons.map((lesson) => (
                          <button
                            key={lesson.id}
                            onClick={() => setSelectedLesson(lesson)}
                            className={`w-full px-4 py-2 flex items-center text-left hover:bg-gray-100 dark:hover:bg-gray-800 ${
                              selectedLesson?.id === lesson.id
                                ? 'bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-600'
                                : ''
                            }`}
                          >
                            <svg
                              className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0"
                              fill="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path d="M8 5v14l11-7z" />
                            </svg>
                            <span className="text-sm text-gray-700 dark:text-gray-300 flex-1">
                              {lesson.title}
                            </span>
                            <span className="text-xs text-gray-500 ml-2">
                              {lesson.duration}m
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
