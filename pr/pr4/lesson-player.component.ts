import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { CourseService } from '../../services/course.service';
import { Course, Lesson } from '../../models/course.models';

@Component({
  selector: 'app-lesson-player',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="lesson-player" *ngIf="lesson && course">
      <!-- Навигация -->
      <div class="lesson-nav">
        <button class="nav-btn" (click)="goBack()">← Назад к курсу</button>
        
        <div class="lesson-progress">
          Урок {{ lessonIndex + 1 }} из {{ course.lessons.length }}
        </div>
        
        <div class="nav-buttons">
          <button 
            class="nav-btn"
            *ngIf="hasPrevLesson()"
            (click)="goToLesson(prevLessonId!)">
            ← Предыдущий
          </button>
          
          <button 
            *ngIf="hasNextLesson()"
            class="nav-btn primary"
            (click)="goToLesson(nextLessonId!)">
            Следующий →
          </button>
          
          <button 
            *ngIf="!hasNextLesson()"
            class="nav-btn success"
            (click)="completeCourse()">
            Завершить курс 🎉
          </button>
        </div>
      </div>
      
      <!-- Контент урока -->
      <div class="lesson-content">
        <h1>{{ lesson.title }}</h1>
        
        <div class="lesson-meta">
          <span>⏱️ {{ lesson.duration }} минут</span>
          <span *ngIf="lesson.completed">✅ Завершено</span>
        </div>
        
        <!-- Видео -->
        <div class="video-container" *ngIf="lesson.videoUrl">
          <div class="video-placeholder">
            🎥 Видео-урок (URL: {{ lesson.videoUrl }})
          </div>
        </div>
        
        <!-- Текст урока -->
        <div class="text-content">
          <p>{{ lesson.content }}</p>
        </div>
        
        <!-- Действия -->
        <div class="lesson-actions">
          <div class="completion-section">
            <label class="checkbox-label">
              <input 
                type="checkbox" 
                [checked]="lesson.completed"
                (change)="toggleCompletion($event)">
              <span>Отметить как пройденное</span>
            </label>
          </div>
          
          <!-- Кнопка теста -->
          <button 
            *ngIf="lesson.quiz"
            class="quiz-btn"
            (click)="startQuiz()">
            📝 Пройти тест
            <span *ngIf="lesson.quiz.completed">
              ({{ lesson.quiz.userScore }}%)
            </span>
          </button>
        </div>
      </div>
      
      <!-- Боковая панель с содержанием -->
      <div class="sidebar">
        <h3>Содержание курса</h3>
        <div class="lessons-sidebar">
          <div 
            *ngFor="let l of course.lessons; let i = index"
            class="sidebar-lesson"
            [class.active]="l.id === lesson.id"
            [class.completed]="l.completed"
            (click)="goToLesson(l.id)">
            
            <div class="sidebar-lesson-number">{{ i + 1 }}</div>
            <div class="sidebar-lesson-content">
              <div class="sidebar-lesson-title">{{ l.title }}</div>
              <div class="sidebar-lesson-meta">
                <span>{{ l.duration }} мин</span>
                <span *ngIf="l.completed">✅</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div *ngIf="!lesson" class="loading">
      Урок не найден
    </div>
  `,
  styles: [`
    .lesson-player {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 2rem;
      max-width: 1200px;
      margin: 0 auto;
    }
    
    @media (max-width: 768px) {
      .lesson-player {
        grid-template-columns: 1fr;
      }
    }
    
    .lesson-nav {
      grid-column: 1 / -1;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      background: white;
      border-radius: 0.75rem;
      margin-bottom: 1rem;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }
    
    .nav-btn {
      padding: 0.5rem 1rem;
      border: 1px solid #e5e7eb;
      background: white;
      border-radius: 0.5rem;
      cursor: pointer;
      font-size: 0.875rem;
      transition: all 0.2s;
    }
    
    .nav-btn:hover {
      border-color: #4f46e5;
      color: #4f46e5;
    }
    
    .nav-btn.primary {
      background: #4f46e5;
      color: white;
      border: none;
    }
    
    .nav-btn.primary:hover {
      opacity: 0.9;
    }
    
    .nav-btn.success {
      background: #10b981;
      color: white;
      border: none;
    }
    
    .lesson-progress {
      color: #6b7280;
      font-weight: 500;
    }
    
    .nav-buttons {
      display: flex;
      gap: 0.5rem;
    }
    
    .lesson-content {
      background: white;
      border-radius: 0.75rem;
      padding: 2rem;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }
    
    .lesson-content h1 {
      margin: 0 0 1rem 0;
      color: #1f2937;
    }
    
    .lesson-meta {
      display: flex;
      gap: 1rem;
      color: #6b7280;
      margin-bottom: 2rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid #e5e7eb;
    }
    
    .video-container {
      margin-bottom: 2rem;
    }
    
    .video-placeholder {
      width: 100%;
      height: 300px;
      background: #1f2937;
      border-radius: 0.75rem;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 1.125rem;
    }
    
    .text-content {
      line-height: 1.6;
      color: #374151;
    }
    
    .text-content p {
      margin: 0 0 1rem 0;
    }
    
    .lesson-actions {
      margin-top: 2rem;
      padding-top: 1rem;
      border-top: 1px solid #e5e7eb;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      color: #374151;
    }
    
    .checkbox-label input {
      width: 1.125rem;
      height: 1.125rem;
      cursor: pointer;
    }
    
    .quiz-btn {
      padding: 0.75rem 1.5rem;
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      color: white;
      border: none;
      border-radius: 0.5rem;
      font-size: 1rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
    }
    
    .quiz-btn:hover {
      opacity: 0.9;
      transform: translateY(-2px);
    }
    
    .sidebar {
      background: white;
      border-radius: 0.75rem;
      padding: 1.5rem;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      height: fit-content;
    }
    
    .sidebar h3 {
      margin: 0 0 1rem 0;
      color: #1f2937;
      font-size: 1.125rem;
    }
    
    .lessons-sidebar {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    
    .sidebar-lesson {
      display: flex;
      gap: 0.75rem;
      padding: 0.75rem;
      border-radius: 0.5rem;
      cursor: pointer;
      transition: all 0.2s;
    }
    
    .sidebar-lesson:hover {
      background: #f9fafb;
    }
    
    .sidebar-lesson.active {
      background: #e0e7ff;
      border-left: 3px solid #4f46e5;
    }
    
    .sidebar-lesson.completed {
      opacity: 0.7;
    }
    
    .sidebar-lesson-number {
      width: 24px;
      height: 24px;
      background: #e5e7eb;
      color: #6b7280;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.75rem;
      font-weight: 600;
      flex-shrink: 0;
    }
    
    .sidebar-lesson.active .sidebar-lesson-number {
      background: #4f46e5;
      color: white;
    }
    
    .sidebar-lesson-content {
      flex: 1;
    }
    
    .sidebar-lesson-title {
      font-size: 0.875rem;
      color: #374151;
      margin-bottom: 0.25rem;
    }
    
    .sidebar-lesson-meta {
      display: flex;
      gap: 0.5rem;
      font-size: 0.75rem;
      color: #6b7280;
    }
    
    .loading {
      text-align: center;
      padding: 3rem;
      color: #6b7280;
    }
  `]
})
export class LessonPlayerComponent implements OnInit {
  @Input() courseId: string = '';
  @Input() lessonId: string = '';
  @Output() lessonCompleted = new EventEmitter<void>();
  
  course: Course | null = null;
  lesson: Lesson | null = null;
  lessonIndex: number = 0;
  prevLessonId: string | null = null;
  nextLessonId: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private courseService: CourseService
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const courseId = params.get('courseId');
      const lessonId = params.get('lessonId');
      
      if (courseId && lessonId) {
        this.loadLesson(courseId, lessonId);
      }
    });
  }

  loadLesson(courseId: string, lessonId: string) {
    this.course = this.courseService.getCourse(courseId);
    if (!this.course) return;
    
    this.lesson = this.course.lessons.find(l => l.id === lessonId) || null;
    
    if (this.lesson) {
      this.lessonIndex = this.course.lessons.findIndex(l => l.id === lessonId);
      this.prevLessonId = this.lessonIndex > 0 
        ? this.course.lessons[this.lessonIndex - 1].id 
        : null;
      this.nextLessonId = this.lessonIndex < this.course.lessons.length - 1 
        ? this.course.lessons[this.lessonIndex + 1].id 
        : null;
    }
  }

  toggleCompletion(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    if (this.course && this.lesson) {
      this.courseService.updateProgress(this.course.id, this.lesson.id, checked);
      this.lesson.completed = checked;
    }
  }

  hasPrevLesson(): boolean {
    return this.prevLessonId !== null;
  }

  hasNextLesson(): boolean {
    return this.nextLessonId !== null;
  }

  goToLesson(lessonId: string) {
    if (this.course) {
      this.router.navigate(['/lesson', this.course.id, lessonId]);
    }
  }

  goBack() {
    if (this.course) {
      this.router.navigate(['/course', this.course.id]);
    } else {
      this.router.navigate(['/courses']);
    }
  }

  startQuiz() {
    if (this.course && this.lesson?.quiz) {
      this.router.navigate(['/quiz', this.course.id, this.lesson.id]);
    }
  }

  completeCourse() {
    alert('Поздравляем! Вы завершили курс! 🎉');
    this.router.navigate(['/courses']);
  }
}