import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CourseService } from '../../services/course.service';
import { Course, Lesson } from '../../models/course.models';

@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="course-detail">
      <div *ngIf="course; else loading">
        <!-- Заголовок курса -->
        <div class="course-header">
          <div class="breadcrumbs">
            <a routerLink="/courses">Курсы</a> / {{ course.title }}
          </div>
          
          <div class="header-content">
            <div class="course-info">
              <h1>{{ course.title }}</h1>
              <p class="description">{{ course.description }}</p>
              
              <div class="meta-grid">
                <div class="meta-item">
                  <span class="meta-label">👨‍🏫 Инструктор:</span>
                  <span class="meta-value">{{ course.instructor }}</span>
                </div>
                <div class="meta-item">
                  <span class="meta-label">⏱️ Длительность:</span>
                  <span class="meta-value">{{ course.duration }} часов</span>
                </div>
                <div class="meta-item">
                  <span class="meta-label">⭐ Рейтинг:</span>
                  <span class="meta-value">{{ course.rating }}</span>
                </div>
                <div class="meta-item">
                  <span class="meta-label">👥 Студентов:</span>
                  <span class="meta-value">{{ course.students }}</span>
                </div>
              </div>
            </div>
            
            <div class="progress-card">
              <div class="progress-circle">
                <div class="circle" [style.--progress]="course.progress / 100">
                  <span class="progress-value">{{ course.progress }}%</span>
                </div>
              </div>
              
              <div class="progress-stats">
                <div class="stat">
                  <span class="stat-label">Завершено уроков:</span>
                  <span class="stat-value">
                    {{ getCompletedLessons() }}/{{ course.lessons.length }}
                  </span>
                </div>
                
                <button 
                  *ngIf="getNextLesson()"
                  class="continue-btn"
                  [routerLink]="['/lesson', course.id, getNextLesson()?.id]">
                  {{ course.progress === 0 ? 'Начать курс' : 'Продолжить' }}
                </button>
                
                <button 
                  *ngIf="!getNextLesson() && course.progress > 0"
                  class="complete-btn">
                  🎉 Курс завершен!
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Список уроков -->
        <div class="lessons-section">
          <h2>📖 Уроки курса</h2>
          
          <div class="lessons-list">
            <div 
              *ngFor="let lesson of course.lessons; let i = index"
              class="lesson-item"
              [class.completed]="lesson.completed"
              [routerLink]="['/lesson', course.id, lesson.id]">
              
              <div class="lesson-number">{{ i + 1 }}</div>
              
              <div class="lesson-content">
                <div class="lesson-header">
                  <h3>{{ lesson.title }}</h3>
                  <div class="lesson-meta">
                    <span class="duration">⏱️ {{ lesson.duration }} мин.</span>
                    <span 
                      class="status"
                      [class.completed]="lesson.completed">
                      {{ lesson.completed ? '✅ Завершено' : '▶️ Не начато' }}
                    </span>
                  </div>
                </div>
                
                <p class="lesson-desc">{{ lesson.content.substring(0, 100) }}...</p>
                
                <div class="lesson-footer">
                  <span 
                    class="quiz-badge"
                    *ngIf="lesson.quiz">
                    📝 Тест
                    <span *ngIf="lesson.quiz.completed">
                      ({{ lesson.quiz.userScore }}%)
                    </span>
                  </span>
                  <span 
                    class="video-badge"
                    *ngIf="lesson.videoUrl">
                    🎥 Видео
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <ng-template #loading>
        <div class="loading">Загрузка курса...</div>
      </ng-template>
    </div>
  `,
  styles: [`
    .course-detail {
      max-width: 1200px;
      margin: 0 auto;
    }
    
    .breadcrumbs {
      margin-bottom: 1rem;
      color: #6b7280;
    }
    
    .breadcrumbs a {
      color: #4f46e5;
      text-decoration: none;
    }
    
    .breadcrumbs a:hover {
      text-decoration: underline;
    }
    
    .header-content {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 2rem;
      margin-bottom: 3rem;
    }
    
    @media (max-width: 768px) {
      .header-content {
        grid-template-columns: 1fr;
      }
    }
    
    .course-info h1 {
      margin: 0 0 1rem 0;
      color: #1f2937;
      font-size: 2rem;
    }
    
    .description {
      color: #6b7280;
      line-height: 1.6;
      margin-bottom: 2rem;
    }
    
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1rem;
    }
    
    .meta-item {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    
    .meta-label {
      color: #6b7280;
      font-size: 0.875rem;
    }
    
    .meta-value {
      color: #1f2937;
      font-weight: 500;
    }
    
    .progress-card {
      background: white;
      border-radius: 1rem;
      padding: 1.5rem;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
      border: 1px solid #e5e7eb;
    }
    
    .progress-circle {
      display: flex;
      justify-content: center;
      margin-bottom: 1.5rem;
    }
    
    .circle {
      width: 120px;
      height: 120px;
      border-radius: 50%;
      background: conic-gradient(#4f46e5 calc(var(--progress) * 360deg), #e5e7eb 0deg);
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
    }
    
    .circle::before {
      content: '';
      position: absolute;
      width: 90px;
      height: 90px;
      background: white;
      border-radius: 50%;
    }
    
    .progress-value {
      position: relative;
      z-index: 1;
      font-size: 1.5rem;
      font-weight: 600;
      color: #4f46e5;
    }
    
    .progress-stats {
      text-align: center;
    }
    
    .stat {
      margin-bottom: 1rem;
    }
    
    .stat-label {
      display: block;
      color: #6b7280;
      font-size: 0.875rem;
      margin-bottom: 0.25rem;
    }
    
    .stat-value {
      font-size: 1.25rem;
      font-weight: 600;
      color: #1f2937;
    }
    
    .continue-btn,
    .complete-btn {
      width: 100%;
      padding: 0.75rem;
      border: none;
      border-radius: 0.5rem;
      font-size: 1rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
    }
    
    .continue-btn {
      background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
      color: white;
    }
    
    .complete-btn {
      background: #10b981;
      color: white;
    }
    
    .continue-btn:hover {
      opacity: 0.9;
      transform: translateY(-2px);
    }
    
    .lessons-section {
      margin-top: 3rem;
    }
    
    .lessons-section h2 {
      color: #1f2937;
      margin-bottom: 1.5rem;
      font-size: 1.5rem;
    }
    
    .lessons-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    
    .lesson-item {
      background: white;
      border-radius: 0.75rem;
      padding: 1.5rem;
      border: 1px solid #e5e7eb;
      display: flex;
      gap: 1rem;
      cursor: pointer;
      transition: all 0.2s;
    }
    
    .lesson-item:hover {
      transform: translateX(4px);
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
      border-color: #4f46e5;
    }
    
    .lesson-item.completed {
      background: #f0fdf4;
      border-color: #86efac;
    }
    
    .lesson-number {
      width: 40px;
      height: 40px;
      background: #e0e7ff;
      color: #4f46e5;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      flex-shrink: 0;
    }
    
    .lesson-item.completed .lesson-number {
      background: #86efac;
      color: #065f46;
    }
    
    .lesson-content {
      flex: 1;
    }
    
    .lesson-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 0.5rem;
    }
    
    .lesson-header h3 {
      margin: 0;
      color: #1f2937;
      font-size: 1.125rem;
    }
    
    .lesson-meta {
      display: flex;
      gap: 1rem;
      font-size: 0.875rem;
    }
    
    .duration {
      color: #6b7280;
    }
    
    .status {
      color: #dc2626;
    }
    
    .status.completed {
      color: #059669;
    }
    
    .lesson-desc {
      color: #6b7280;
      margin: 0 0 1rem 0;
      line-height: 1.5;
    }
    
    .lesson-footer {
      display: flex;
      gap: 0.5rem;
    }
    
    .quiz-badge,
    .video-badge {
      background: #e0e7ff;
      color: #4f46e5;
      padding: 0.25rem 0.5rem;
      border-radius: 0.375rem;
      font-size: 0.75rem;
      font-weight: 500;
    }
    
    .video-badge {
      background: #fef3c7;
      color: #92400e;
    }
    
    .loading {
      text-align: center;
      padding: 3rem;
      color: #6b7280;
    }
  `]
})
export class CourseDetailComponent implements OnInit {
  course: Course | null = null;

  constructor(
    private route: ActivatedRoute,
    private courseService: CourseService
  ) {}

  ngOnInit() {
    const courseId = this.route.snapshot.paramMap.get('id');
    if (courseId) {
      this.course = this.courseService.getCourse(courseId) || null;
    }
  }

  getCompletedLessons(): number {
    return this.course?.lessons.filter(l => l.completed).length || 0;
  }

  getNextLesson(): Lesson | undefined {
    return this.course?.lessons.find(l => !l.completed);
  }
}