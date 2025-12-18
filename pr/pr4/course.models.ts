// Все модели в одном файле для простоты

export interface Course {
  id: string;
  title: string;
  description: string;
  instructor: string;
  duration: number; // часов
  category: string;
  rating: number;
  students: number;
  progress: number; // 0-100
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  title: string;
  duration: number; // минут
  content: string;
  videoUrl?: string;
  completed: boolean;
  quiz?: Quiz;
}

export interface Quiz {
  id: string;
  title: string;
  questions: Question[];
  passingScore: number;
  userScore?: number;
  completed: boolean;
}

export interface Question {
  id: string;
  text: string;
  options: Option[];
  correctAnswerId: string;
  userAnswerId?: string;
}

export interface Option {
  id: string;
  text: string;
}

export interface Progress {
  courseId: string;
  completedLessons: number;
  totalLessons: number;
  score: number;
  lastAccessed: Date;
}