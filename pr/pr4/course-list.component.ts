import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CourseService } from '../../services/course.service';
import { Course } from '../../models/course.models';

@Component({
  selector: 'app-course-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="course-list">
      <h2>📚 Доступные курсы</h2>
      
      <div class="filters">
        <input 
          type="text" 
          [(ngModel)]="searchQuery"
          (input)="filterCourses()"
          placeholder="Поиск курсов..."
          class="search-input">
        
        <select 
          [(ngModel)]="selectedCategory"
          (change)="filterCourses()"
          class="category-select">
          <option value="">Все категории</option>
          <option *ngFor="let category of categories" [value]="category">
            {{ category }}
          </option>
        </select>
      </div>
      
      <div class="courses-grid">
        <div 
          *ngFor="let course of filteredCourses"
          class="course-card"
          [routerLink]="['/course', course.id]">
          
          <div class="course-header">
            <span class="category-badge">{{ course.category }}</span>
            <span class="rating">⭐ {{ course.rating }}</span>
          </div>
          
          <h3 class="course-title">{{ course.title }}</h3>
          <p class="course-desc">{{ course.description }}</p>
          
          <div class="course-meta">
            <span>👨‍🏫 {{ course.instructor }}</span>
            <span>⏱️ {{ course.duration }} ч.</span>
            <span>👥 {{ course.students }} студентов</span>
          </div>
          
          <div class="progress-section" *ngIf="course.progress > 0">
            <div class="progress-info">
              <span>Прогресс: {{ course.progress }}%</span>
            </div>
            <div class="progress-bar">
              <div 
                class="progress-fill" 
                [style.width.%]="course.progress">
              </div>
            </div>
          </div>
          
          <button 
            class="continue-btn"
            *ngIf="course.progress > 0 && course.progress < 100">
            Продолжить обучение →
          </button>
          <button 
            class="start-btn"
            *ngIf="course.progress === 0">
            Начать курс
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .course-list {
      max-width: 1200px;
      margin: 0 auto;
    }
    
    h2 {
      color: #1f2937;
      margin-bottom: 1.5rem;
    }
    
    .filters {
      display: flex;
      gap: 1rem;
      margin-bottom: 2rem;
    }
    
    .search-input,
    .category-select {
      padding: 0.75rem 1rem;
      border: 2px solid #e5e7eb;
      border-radius: 0.5rem;
      font-size: 1rem;
      flex: 1;
      max-width: 300px;
    }
    
    .search-input:focus,
    .category-select:focus {
      outline: none;
      border-color: #4f46e5;
    }
    
    .courses-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.5rem;
    }
    
    .course-card {
      background: white;
      border-radius: 0.75rem;
      padding: 1.5rem;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
      transition: transform 0.2s, box-shadow 0.2s;
      cursor: pointer;
      border: 1px solid #e5e7eb;
    }
    
    .course-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
    }
    
    .course-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }
    
    .category-badge {
      background: #e0e7ff;
      color: #4f46e5;
      padding: 0.25rem 0.75rem;
      border-radius: 1rem;
      font-size: 0.875rem;
      font-weight: 500;
    }
    
    .rating {
      color: #f59e0b;
      font-weight: 600;
    }
    
    .course-title {
      margin: 0 0 0.75rem 0;
      color: #1f2937;
      font-size: 1.25rem;
      font-weight: 600;
    }
    
    .course-desc {
      color: #6b7280;
      margin: 0 0 1rem 0;
      line-height: 1.5;
      font-size: 0.95rem;
    }
    
    .course-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      margin: 1rem 0;
      color: #6b7280;
      font-size: 0.875rem;
    }
    
    .progress-section {
      margin: 1rem 0;
    }
    
    .progress-info {
      display: flex;
      justify-content: space-between;
      margin-bottom: 0.5rem;
      font-size: 0.875rem;
      color: #6b7280;
    }
    
    .progress-bar {
      height: 8px;
      background: #e5e7eb;
      border-radius: 4px;
      overflow: hidden;
    }
    
    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #4f46e5, #7c3aed);
      border-radius: 4px;
      transition: width 0.3s ease;
    }
    
    .continue-btn,
    .start-btn {
      width: 100%;
      padding: 0.75rem;
      border: none;
      border-radius: 0.5rem;
      font-size: 1rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
      margin-top: 1rem;
    }
    
    .continue-btn {
      background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
      color: white;
    }
    
    .start-btn {
      background: #f3f4f6;
      color: #4f46e5;
      border: 2px solid #4f46e5;
    }
    
    .continue-btn:hover {
      opacity: 0.9;
      transform: translateY(-2px);
    }
    
    .start-btn:hover {
      background: #e0e7ff;
    }
  `]
})
export class CourseListComponent implements OnInit {
  courses: any[] = [];
  filteredCourses: any[] = [];
  categories: string[] = [];
  searchQuery = '';
  selectedCategory = '';

  constructor(private courseService: CourseService) {}

  ngOnInit() {
    this.courses = this.courseService.getCourses();
    this.filteredCourses = [...this.courses];
    
    // Получаем уникальные категории
    this.categories = [...new Set(this.courses.map(c => c.category))];
  }

  filterCourses() {
    this.filteredCourses = this.courses.filter(course => {
      const matchesSearch = course.title.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                          course.description.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchesCategory = !this.selectedCategory || course.category === this.selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }
}