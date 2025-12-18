import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CourseService } from '../../services/course.service';
import { Course, Progress } from '../../models/course.models';

@Component({
  selector: 'app-progress-tracker',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="progress-tracker">
      <h2>📊 Мой прогресс обучения</h2>
      
      <!-- Общая статистика -->
      <div class="overall-stats">
        <div class="stat-card">
          <div class="stat-icon">📚</div>
          <div class="stat-info">
            <div class="stat-value">{{ totalCourses }}</div>
            <div class="stat-label">Курсы</div>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">✅</div>
          <div class="stat-info">
            <div class="stat-value">{{ completedLessons }}</div>
            <div class="stat-label">Завершено уроков</div>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">⏱️</div>
          <div class="stat-info">
            <div class="stat-value">{{ totalTime }} ч</div>
            <div class="stat-label">Общее время</div>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">📈</div>
          <div class="stat-info">
            <div class="stat-value">{{ averageProgress }}%</div>
            <div class="stat-label">Средний прогресс</div>
          </div>
        </div>
      </div>
      
      <!-- Прогресс по курсам -->
      <div class="courses-progress">
        <h3>Прогресс по курсам</h3>
        
        <div *ngIf="courses.length === 0" class="empty-state">
          <p>Вы еще не начали ни одного курса</p>
          <a routerLink="/courses" class="btn primary">Выбрать курс</a>
        </div>
        
        <div *ngFor="let course of courses" class="course-progress-card">
          <div class="course-header">
            <div class="course-title">
              <h4>{{ course.title }}</h4>
              <span class="course-category">{{ course.category }}</span>
            </div>
            <div class="course-progress">
              <span class="progress-value">{{ course.progress }}%</span>
            </div>
          </div>
          
          <div class="progress-bar">
            <div 
              class="progress-fill" 
              [style.width.%]="course.progress">
            </div>
          </div>
          
          <div class="course-details">
            <div class="detail">
              <span class="detail-label">Завершено уроков:</span>
              <span class="detail-value">
                {{ getCompletedLessons(course) }}/{{ course.lessons.length }}
              </span>
            </div>
            
            <div class="detail">
              <span class="detail-label">Пройдено тестов:</span>
              <span class="detail-value">
                {{ getCompletedQuizzes(course) }}/{{ getTotalQuizzes(course) }}
              </span>
            </div>
            
            <div class="detail">
              <span class="detail-label">Общее время:</span>
              <span class="detail-value">
                {{ getTotalDuration(course) }} мин
              </span>
            </div>
          </div>
          
          <div class="course-actions">
            <a 
              [routerLink]="['/course', course.id]"
              class="btn secondary">
              Продолжить
            </a>
          </div>
        </div>
      </div>
      
      <!-- Активность -->
      <div class="recent-activity">
        <h3>Недавняя активность</h3>
        
        <div *ngIf="getRecentActivity().length === 0" class="empty-activity">
          <p>Активность не найдена</p>
        </div>
        
        <div *ngFor="let activity of getRecentActivity()" class="activity-item">
          <div class="activity-icon">
            {{ activity.icon }}
          </div>
          <div class="activity-content">
            <div class="activity-text">{{ activity.text }}</div>
            <div class="activity-time">{{ activity.time }}</div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .progress-tracker {
      max-width: 1200px;
      margin: 0 auto;
    }
    
    h2 {
      color: #1f2937;
      margin-bottom: 2rem;
    }
    
    .overall-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      margin-bottom: 3rem;
    }
    
    .stat-card {
      background: white;
      border-radius: 1rem;
      padding: 1.5rem;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
      display: flex;
      align-items: center;
      gap: 1rem;
      transition: transform 0.2s;
    }
    
    .stat-card:hover {
      transform: translateY(-4px);
    }
    
    .stat-icon {
      font-size: 2rem;
    }
    
    .stat-info {
      flex: 1;
    }
    
    .stat-value {
      font-size: 2rem;
      font-weight: bold;
      color: #1f2937;
    }
    
    .stat-label {
      color: #6b7280;
      font-size: 0.875rem;
    }
    
    .courses-progress {
      margin-bottom: 3rem;
    }
    
    .courses-progress h3 {
      color: #1f2937;
      margin-bottom: 1.5rem;
    }
    
    .empty-state {
      text-align: center;
      padding: 3rem;
      background: white;
      border-radius: 1rem;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }
    
    .empty-state p {
      color: #6b7280;
      margin-bottom: 1rem;
    }
    
    .btn {
      display: inline-block;
      padding: 0.75rem 1.5rem;
      border-radius: 0.5rem;
      text-decoration: none;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
      border: none;
    }
    
    .btn.primary {
      background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
      color: white;
    }
    
    .btn.secondary {
      background: #f3f4f6;
      color: #4f46e5;
      border: 2px solid #4f46e5;
    }
    
    .btn:hover {
      opacity: 0.9;
      transform: translateY(-2px);
    }
    
    .course-progress-card {
      background: white;
      border-radius: 1rem;
      padding: 1.5rem;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
      margin-bottom: 1rem;
    }
    
    .course-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
    }
    
    .course-title h4 {
      margin: 0 0 0.5rem 0;
      color: #1f2937;
    }
    
    .course-category {
      display: inline-block;
      background: #e0e7ff;
      color: #4f46e5;
      padding: 0.25rem 0.75rem;
      border-radius: 1rem;
      font-size: 0.75rem;
      font-weight: 500;
    }
    
    .progress-value {
      font-size: 1.5rem;
      font-weight: bold;
      color: #4f46e5;
    }
    
    .progress-bar {
      height: 8px;
      background: #e5e7eb;
      border-radius: 4px;
      margin-bottom: 1rem;
      overflow: hidden;
    }
    
    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #4f46e5, #7c3aed);
      border-radius: 4px;
      transition: width 0.3s ease;
    }
    
    .course-details {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 1rem;
      margin-bottom: 1rem;
    }
    
    .detail {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    
    .detail-label {
      color: #6b7280;
      font-size: 0.875rem;
    }
    
    .detail-value {
      color: #1f2937;
      font-weight: 500;
    }
    
    .course-actions {
      text-align: right;
    }
    
    .recent-activity {
      background: white;
      border-radius: 1rem;
      padding: 1.5rem;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }
    
    .recent-activity h3 {
      color: #1f2937;
      margin-bottom: 1.5rem;
    }
    
    .empty-activity {
      text-align: center;
      padding: 2rem;
      color: #6b7280;
    }
    
    .activity-item {
      display: flex;
      gap: 1rem;
      padding: 1rem;
      border-radius: 0.75rem;
      margin-bottom: 0.5rem;
      transition: background 0.2s;
    }
    
    .activity-item:hover {
      background: #f9fafb;
    }
    
    .activity-icon {
      width: 40px;
      height: 40px;
      background: #e0e7ff;
      color: #4f46e5;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.125rem;
      flex-shrink: 0;
    }
    
    .activity-content {
      flex: 1;
    }
    
    .activity-text {
      color: #1f2937;
      margin-bottom: 0.25rem;
    }
    
    .activity-time {
      color: #6b7280;
      font-size: 0.875rem;
    }
  `]
})
export class ProgressTrackerComponent implements OnInit {
  courses: Course[] = [];
  totalCourses = 0;
  completedLessons = 0;
  totalTime = 0;
  averageProgress = 0;

  constructor(private courseService: CourseService) {}

  ngOnInit() {
    this.courses = this.courseService.getCourses();
    this.calculateStats();
  }

  calculateStats() {
    this.totalCourses = this.courses.length;
    
    let totalCompleted = 0;
    let totalDuration = 0;
    let totalProgress = 0;
    
    this.courses.forEach(course => {
      const completed = course.lessons.filter(l => l.completed).length;
      totalCompleted += completed;
      totalProgress += course.progress;
      
      course.lessons.forEach(lesson => {
        if (lesson.completed) {
          totalDuration += lesson.duration;
        }
      });
    });
    
    this.completedLessons = totalCompleted;
    this.totalTime = Math.round(totalDuration / 60);
    this.averageProgress = Math.round(totalProgress / this.courses.length) || 0;
  }

  getCompletedLessons(course: Course): number {
    return course.lessons.filter(l => l.completed).length;
  }

  getCompletedQuizzes(course: Course): number {
    return course.lessons.filter(l => l.quiz?.completed).length;
  }

  getTotalQuizzes(course: Course): number {
    return course.lessons.filter(l => l.quiz).length;
  }

  getTotalDuration(course: Course): number {
    return course.lessons.reduce((sum, lesson) => sum + lesson.duration, 0);
  }

  getRecentActivity() {
    const activities: Array<{icon: string, text: string, time: string}> = [];
    
    this.courses.forEach(course => {
      course.lessons.forEach(lesson => {
        if (lesson.completed) {
          activities.push({
            icon: '✅',
            text: `Завершен урок "${lesson.title}" в курсе "${course.title}"`,
            time: 'Сегодня'
          });
        }
        
        if (lesson.quiz?.completed) {
          activities.push({
            icon: '📝',
            text: `Пройден тест "${lesson.quiz.title}" в курсе "${course.title}"`,
            time: 'Вчера'
          });
        }
      });
    });
    
    return activities.slice(0, 5); // Последние 5 активностей
  }
}