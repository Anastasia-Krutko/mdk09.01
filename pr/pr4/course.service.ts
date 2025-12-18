import { Injectable } from '@angular/core';
import { Course, Lesson, Quiz, Progress } from '../models/course.models';

@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private courses: Course[] = [
    {
      id: '1',
      title: 'Angular для начинающих',
      description: 'Изучите основы Angular с нуля',
      instructor: 'Анна Иванова',
      duration: 12,
      category: 'Frontend',
      rating: 4.8,
      students: 1245,
      progress: 60,
      lessons: [
        {
          id: '1-1',
          title: 'Введение в Angular',
          duration: 45,
          content: 'Что такое Angular и зачем он нужен...',
          videoUrl: 'https://example.com/video1',
          completed: true,
          quiz: {
            id: 'q1',
            title: 'Проверка знаний по введению',
            passingScore: 70,
            completed: true,
            userScore: 85,
            questions: [
              {
                id: 'q1-1',
                text: 'Что такое Angular?',
                correctAnswerId: 'a2',
                options: [
                  { id: 'a1', text: 'Библиотека JavaScript' },
                  { id: 'a2', text: 'Фреймворк для SPA' },
                  { id: 'a3', text: 'Язык программирования' }
                ]
              }
            ]
          }
        },
        {
          id: '1-2',
          title: 'Компоненты и шаблоны',
          duration: 60,
          content: 'Создание компонентов и работа с шаблонами...',
          completed: true,
          quiz: {
            id: 'q2',
            title: 'Тест по компонентам',
            passingScore: 70,
            completed: false,
            questions: [
              {
                id: 'q2-1',
                text: 'Как создать компонент?',
                correctAnswerId: 'a1',
                options: [
                  { id: 'a1', text: '@Component декоратор' },
                  { id: 'a2', text: 'function createComponent()' },
                  { id: 'a3', text: 'new Component()' }
                ]
              }
            ]
          }
        }
      ]
    },
    {
      id: '2',
      title: 'JavaScript продвинутый',
      description: 'Глубокое погружение в JavaScript',
      instructor: 'Петр Сидоров',
      duration: 20,
      category: 'JavaScript',
      rating: 4.9,
      students: 2543,
      progress: 30,
      lessons: [
        {
          id: '2-1',
          title: 'Замыкания и Scope',
          duration: 50,
          content: 'Понимание замыканий в JavaScript...',
          completed: true
        }
      ]
    }
  ];

  private progress: Progress[] = [];

  constructor() {
    this.loadProgress();
  }

  getCourses(): Course[] {
    return this.courses;
  }

  getCourse(id: string): Course | undefined {
    return this.courses.find(c => c.id === id);
  }

  getProgress(courseId: string): Progress | undefined {
    return this.progress.find(p => p.courseId === courseId);
  }

  updateProgress(courseId: string, lessonId: string, completed: boolean): void {
    const course = this.getCourse(courseId);
    if (!course) return;

    // Обновляем статус урока
    const lesson = course.lessons.find(l => l.id === lessonId);
    if (lesson) {
      lesson.completed = completed;
    }

    // Обновляем прогресс курса
    const completedLessons = course.lessons.filter(l => l.completed).length;
    course.progress = Math.round((completedLessons / course.lessons.length) * 100);

    // Сохраняем прогресс
    let progress = this.progress.find(p => p.courseId === courseId);
    if (!progress) {
      progress = {
        courseId,
        completedLessons,
        totalLessons: course.lessons.length,
        score: 0,
        lastAccessed: new Date()
      };
      this.progress.push(progress);
    } else {
      progress.completedLessons = completedLessons;
      progress.totalLessons = course.lessons.length;
      progress.lastAccessed = new Date();
    }

    this.saveProgress();
  }

  submitQuiz(courseId: string, lessonId: string, quizId: string, answers: { [questionId: string]: string }): number {
    const course = this.getCourse(courseId);
    if (!course) return 0;

    const lesson = course.lessons.find(l => l.id === lessonId);
    if (!lesson || !lesson.quiz) return 0;

    let correct = 0;
    lesson.quiz.questions.forEach(q => {
      q.userAnswerId = answers[q.id];
      if (q.userAnswerId === q.correctAnswerId) {
        correct++;
      }
    });

    const score = Math.round((correct / lesson.quiz.questions.length) * 100);
    lesson.quiz.userScore = score;
    lesson.quiz.completed = true;

    // Обновляем общий прогресс
    const progress = this.getProgress(courseId);
    if (progress) {
      progress.score = Math.max(progress.score, score);
    }

    this.saveProgress();
    return score;
  }

  private saveProgress(): void {
    localStorage.setItem('course-progress', JSON.stringify(this.progress));
  }

  private loadProgress(): void {
    const saved = localStorage.getItem('course-progress');
    if (saved) {
      try {
        this.progress = JSON.parse(saved);
      } catch (e) {
        console.error('Ошибка загрузки прогресса:', e);
        this.progress = [];
      }
    }
  }
}