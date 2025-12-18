import { Component, Pipe, PipeTransform } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// ============ МОДЕЛИ ДАННЫХ ============
interface Event {
  id: number;
  title: string;
  description: string;
  date: Date;
  participants: number;
  maxParticipants: number;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  rating: number;
  price: number;
  location: string;
  category: string;
}

// ============ КАСТОМНЫЕ ПАЙПЫ ============

// 1. Пайп для форматирования дат событий
@Pipe({ name: 'eventDate' })
export class EventDatePipe implements PipeTransform {
  transform(value: Date): string {
    const now = new Date();
    const eventDate = new Date(value);
    const diffDays = Math.floor((eventDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Сегодня';
    if (diffDays === 1) return 'Завтра';
    if (diffDays === -1) return 'Вчера';
    if (diffDays > 0 && diffDays < 7) return `Через ${diffDays} дней`;
    if (diffDays < 0 && diffDays > -7) return `${Math.abs(diffDays)} дней назад`;
    
    return eventDate.toLocaleDateString('ru-RU', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}

// 2. Пайп для количества участников (с параметрами)
@Pipe({ name: 'participantsFormat' })
export class ParticipantsPipe implements PipeTransform {
  transform(value: number, max: number = 100, showPercentage: boolean = false): string {
    if (value === 0) return 'Нет участников';
    if (value === 1) return '1 участник';
    if (value < 5) return `${value} участника`;
    if (value < 20) return `${value} участников`;
    
    const percentage = Math.round((value / max) * 100);
    
    if (showPercentage) {
      return `${value} участников (${percentage}%)`;
    }
    
    if (percentage >= 100) return 'Полная запись!';
    if (percentage >= 80) return `${value} участников (почти заполнено)`;
    
    return `${value} участников`;
  }
}

// 3. Пайп для статусов регистрации
@Pipe({ name: 'registrationStatus' })
export class RegistrationStatusPipe implements PipeTransform {
  transform(status: string, participants: number, maxParticipants: number): string {
    const percentage = (participants / maxParticipants) * 100;
    
    switch(status) {
      case 'upcoming':
        if (percentage >= 100) return 'Регистрация закрыта';
        if (percentage >= 80) return 'Осталось мало мест';
        return 'Открыта для регистрации';
      
      case 'ongoing':
        return 'Мероприятие проходит';
      
      case 'completed':
        return 'Мероприятие завершено';
      
      case 'cancelled':
        return 'Мероприятие отменено';
      
      default:
        return 'Неизвестный статус';
    }
  }
}

// 4. Пайп для рейтинга мероприятий (с параметрами)
@Pipe({ name: 'ratingFormat' })
export class RatingPipe implements PipeTransform {
  transform(value: number, maxStars: number = 5, showNumber: boolean = true): string {
    const rounded = Math.round(value * 2) / 2; // Округляем до 0.5
    const stars = '★'.repeat(Math.floor(rounded)) + 
                 (rounded % 1 === 0.5 ? '½' : '') +
                 '☆'.repeat(maxStars - Math.ceil(rounded));
    
    if (showNumber) {
      return `${stars} (${value.toFixed(1)})`;
    }
    
    return stars;
  }
}

// 5. Пайп для форматирования цены
@Pipe({ name: 'priceFormat' })
export class PricePipe implements PipeTransform {
  transform(value: number): string {
    if (value === 0) return 'Бесплатно';
    return `${value} ₽`;
  }
}

// 6. Пайп для категорий мероприятий (с параметрами)
@Pipe({ name: 'categoryIcon' })
export class CategoryIconPipe implements PipeTransform {
  transform(category: string, showText: boolean = true): string {
    const icons: {[key: string]: string} = {
      'конференция': '🎤',
      'воркшоп': '🛠️',
      'мастер-класс': '🎨',
      'вебинар': '💻',
      'хакатон': '💻',
      'встреча': '🤝',
      'концерт': '🎵',
      'выставка': '🖼️',
      'спорт': '⚽'
    };
    
    const icon = icons[category.toLowerCase()] || '📅';
    
    if (showText) {
      return `${icon} ${category}`;
    }
    
    return icon;
  }
}

// 7. НЕЧИСТЫЙ пайп для фильтрации мероприятий (срабатывает при любом изменении)
@Pipe({ 
  name: 'eventFilter',
  pure: false // Нечистый пайп - обновляется при любом изменении
})
export class EventFilterPipe implements PipeTransform {
  transform(events: Event[], filter: string): Event[] {
    if (!filter || filter.trim() === '') {
      return events;
    }
    
    const searchTerm = filter.toLowerCase().trim();
    
    return events.filter(event => 
      event.title.toLowerCase().includes(searchTerm) ||
      event.description.toLowerCase().includes(searchTerm) ||
      event.location.toLowerCase().includes(searchTerm) ||
      event.category.toLowerCase().includes(searchTerm)
    );
  }
}

// 8. Пайп для форматирования длинных текстов
@Pipe({ name: 'truncate' })
export class TruncatePipe implements PipeTransform {
  transform(value: string, limit: number = 100, completeWords: boolean = false): string {
    if (!value) return '';
    
    if (value.length <= limit) {
      return value;
    }
    
    if (completeWords) {
      limit = value.substr(0, limit).lastIndexOf(' ');
    }
    
    return value.substr(0, limit) + '...';
  }
}

// ============ ГЛАВНЫЙ КОМПОНЕНТ ============
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    EventDatePipe,
    ParticipantsPipe,
    RegistrationStatusPipe,
    RatingPipe,
    PricePipe,
    CategoryIconPipe,
    EventFilterPipe,
    TruncatePipe
  ],
  template: `
    <div class="app">
      <!-- Заголовок -->
      <header class="header">
        <h1>🎪 Система мероприятий</h1>
        <p class="subtitle">Вариант 15 - Демонстрация Angular Pipes</p>
      </header>
      
      <!-- Панель управления -->
      <div class="controls">
        <div class="search-box">
          <input 
            type="text" 
            [(ngModel)]="searchFilter"
            placeholder="Поиск мероприятий..."
            class="search-input">
          <span class="search-icon">🔍</span>
        </div>
        
        <div class="sort-controls">
          <label>Сортировка:</label>
          <select [(ngModel)]="sortBy" class="sort-select">
            <option value="date">По дате</option>
            <option value="participants">По участникам</option>
            <option value="rating">По рейтингу</option>
            <option value="title">По названию</option>
          </select>
        </div>
      </div>
      
      <!-- Статистика -->
      <div class="stats">
        <div class="stat-card">
          <div class="stat-value">{{ events.length }}</div>
          <div class="stat-label">Всего мероприятий</div>
        </div>
        
        <div class="stat-card">
          <div class="stat-value">{{ getUpcomingEvents().length }}</div>
          <div class="stat-label">Предстоящих</div>
        </div>
        
        <div class="stat-card">
          <div class="stat-value">{{ totalParticipants }}</div>
          <div class="stat-label">Всего участников</div>
        </div>
        
        <div class="stat-card">
          <div class="stat-value">{{ averageRating | number:'1.1-1' }}</div>
          <div class="stat-label">Средний рейтинг</div>
        </div>
      </div>
      
      <!-- Демонстрация пайпов -->
      <div class="pipes-demo">
        <h2>📊 Демонстрация Pipes</h2>
        
        <div class="demo-grid">
          <!-- Встроенные пайпы -->
          <div class="demo-card">
            <h3>🎯 Встроенные пайпы</h3>
            <div class="demo-item">
              <strong>Date pipe:</strong> 
              {{ sampleDate | date:'fullDate' }}
            </div>
            <div class="demo-item">
              <strong>Currency pipe:</strong> 
              {{ samplePrice | currency:'RUB':'symbol':'1.0-0' }}
            </div>
            <div class="demo-item">
              <strong>Percent pipe:</strong> 
              {{ sampleRating / 5 | percent }}
            </div>
            <div class="demo-item">
              <strong>UpperCase pipe:</strong> 
              {{ sampleText | uppercase }}
            </div>
            <div class="demo-item">
              <strong>Slice pipe:</strong> 
              {{ sampleText | slice:0:20 }}...
            </div>
          </div>
          
          <!-- Кастомные пайпы -->
          <div class="demo-card">
            <h3>⚡ Кастомные пайпы</h3>
            <div class="demo-item">
              <strong>EventDate:</strong> 
              {{ sampleDate | eventDate }}
            </div>
            <div class="demo-item">
              <strong>Participants:</strong> 
              {{ sampleParticipants | participantsFormat:50:true }}
            </div>
            <div class="demo-item">
              <strong>Registration Status:</strong> 
              {{ 'upcoming' | registrationStatus:sampleParticipants:50 }}
            </div>
            <div class="demo-item">
              <strong>Rating:</strong> 
              {{ sampleRating | ratingFormat:5:true }}
            </div>
            <div class="demo-item">
              <strong>Price:</strong> 
              {{ samplePrice | priceFormat }}
            </div>
          </div>
        </div>
      </div>
      
      <!-- Список мероприятий -->
      <div class="events-list">
        <h2>📅 Список мероприятий</h2>
        
        <div *ngIf="filteredEvents.length === 0" class="empty-state">
          <p>Мероприятия не найдены</p>
        </div>
        
        <div *ngFor="let event of filteredEvents | eventFilter:searchFilter" 
             class="event-card"
             [class.upcoming]="event.status === 'upcoming'"
             [class.ongoing]="event.status === 'ongoing'"
             [class.completed]="event.status === 'completed'"
             [class.cancelled]="event.status === 'cancelled'">
          
          <div class="event-header">
            <div class="event-category">
              {{ event.category | categoryIcon:false }}
              <span class="category-text">{{ event.category }}</span>
            </div>
            
            <div class="event-rating">
              {{ event.rating | ratingFormat:5:false }}
            </div>
          </div>
          
          <h3 class="event-title">{{ event.title }}</h3>
          
          <p class="event-description">
            {{ event.description | truncate:100:true }}
          </p>
          
          <div class="event-details">
            <div class="detail">
              <span class="detail-label">📅 Дата:</span>
              <span class="detail-value">{{ event.date | eventDate }}</span>
            </div>
            
            <div class="detail">
              <span class="detail-label">📍 Место:</span>
              <span class="detail-value">{{ event.location }}</span>
            </div>
            
            <div class="detail">
              <span class="detail-label">👥 Участники:</span>
              <span class="detail-value">
                {{ event.participants | participantsFormat:event.maxParticipants:true }}
              </span>
            </div>
            
            <div class="detail">
              <span class="detail-label">💰 Цена:</span>
              <span class="detail-value">{{ event.price | priceFormat }}</span>
            </div>
          </div>
          
          <div class="event-footer">
            <div class="status-badge" [class]="event.status">
              {{ event.status | registrationStatus:event.participants:event.maxParticipants }}
            </div>
            
            <div class="progress-bar">
              <div class="progress-fill" 
                   [style.width.%]="(event.participants / event.maxParticipants) * 100">
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Создание нового мероприятия -->
      <div class="create-event">
        <h2>➕ Создать мероприятие</h2>
        
        <div class="create-form">
          <input 
            type="text" 
            [(ngModel)]="newEvent.title"
            placeholder="Название мероприятия"
            class="form-input">
          
          <textarea 
            [(ngModel)]="newEvent.description"
            placeholder="Описание"
            class="form-textarea"
            rows="3"></textarea>
          
          <div class="form-row">
            <input 
              type="datetime-local" 
              [(ngModel)]="newEvent.dateString"
              class="form-input">
            
            <input 
              type="number" 
              [(ngModel)]="newEvent.maxParticipants"
              placeholder="Макс. участников"
              class="form-input"
              min="1">
          </div>
          
          <div class="form-row">
            <input 
              type="number" 
              [(ngModel)]="newEvent.price"
              placeholder="Цена"
              class="form-input"
              min="0"
              step="100">
            
            <input 
              type="text" 
              [(ngModel)]="newEvent.location"
              placeholder="Место проведения"
              class="form-input">
          </div>
          
          <div class="form-row">
            <select [(ngModel)]="newEvent.category" class="form-select">
              <option value="конференция">Конференция</option>
              <option value="воркшоп">Воркшоп</option>
              <option value="мастер-класс">Мастер-класс</option>
              <option value="вебинар">Вебинар</option>
              <option value="встреча">Встреча</option>
            </select>
            
            <select [(ngModel)]="newEvent.status" class="form-select">
              <option value="upcoming">Предстоящее</option>
              <option value="ongoing">Идет сейчас</option>
            </select>
          </div>
          
          <button class="create-btn" (click)="addEvent()">
            Создать мероприятие
          </button>
        </div>
      </div>
      
      <!-- Информация о пайпах -->
      <div class="pipes-info">
        <h2>ℹ️ Использованные Pipes</h2>
        
        <div class="pipes-list">
          <div class="pipe-item">
            <h4>Встроенные пайпы:</h4>
            <ul>
              <li><code>date</code> - форматирование дат</li>
              <li><code>currency</code> - форматирование валюты</li>
              <li><code>percent</code> - процентный формат</li>
              <li><code>uppercase</code> - верхний регистр</li>
              <li><code>slice</code> - обрезка строки</li>
              <li><code>number</code> - форматирование чисел</li>
            </ul>
          </div>
          
          <div class="pipe-item">
            <h4>Кастомные пайпы:</h4>
            <ul>
              <li><code>eventDate</code> - умное форматирование дат событий</li>
              <li><code>participantsFormat</code> - форматирование количества участников (с параметрами)</li>
              <li><code>registrationStatus</code> - статус регистрации</li>
              <li><code>ratingFormat</code> - рейтинг в звездах (с параметрами)</li>
              <li><code>priceFormat</code> - форматирование цены</li>
              <li><code>categoryIcon</code> - иконки категорий (с параметрами)</li>
              <li><code>eventFilter</code> - фильтрация (НЕЧИСТЫЙ пайп)</li>
              <li><code>truncate</code> - обрезка длинного текста</li>
            </ul>
          </div>
        </div>
      </div>
      
      <!-- Футер -->
      <footer class="footer">
        <p>Проект демонстрации Angular Pipes. Вариант 15.</p>
        <p>Студентка 3 курса, Frontend Developer</p>
      </footer>
    </div>
  `,
  styles: [`
    /* Основные стили */
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
      min-height: 100vh;
    }
    
    .app {
      max-width: 1200px;
      margin: 0 auto;
      padding: 1rem;
    }
    
    /* Заголовок */
    .header {
      text-align: center;
      margin-bottom: 2rem;
      padding: 2rem;
      background: white;
      border-radius: 1rem;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    
    .header h1 {
      color: #2c3e50;
      margin-bottom: 0.5rem;
      font-size: 2.5rem;
    }
    
    .subtitle {
      color: #7f8c8d;
      font-size: 1.1rem;
    }
    
    /* Управление */
    .controls {
      display: flex;
      gap: 1rem;
      margin-bottom: 2rem;
      flex-wrap: wrap;
    }
    
    .search-box {
      flex: 1;
      position: relative;
      min-width: 300px;
    }
    
    .search-input {
      width: 100%;
      padding: 0.75rem 1rem 0.75rem 3rem;
      border: 2px solid #ddd;
      border-radius: 0.75rem;
      font-size: 1rem;
      transition: all 0.3s;
    }
    
    .search-input:focus {
      outline: none;
      border-color: #3498db;
      box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.2);
    }
    
    .search-icon {
      position: absolute;
      left: 1rem;
      top: 50%;
      transform: translateY(-50%);
      color: #7f8c8d;
    }
    
    .sort-controls {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: white;
      padding: 0 1rem;
      border-radius: 0.75rem;
      min-width: 200px;
    }
    
    .sort-controls label {
      color: #2c3e50;
      font-weight: 500;
    }
    
    .sort-select {
      padding: 0.5rem;
      border: 1px solid #ddd;
      border-radius: 0.5rem;
      background: white;
      cursor: pointer;
    }
    
    /* Статистика */
    .stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      margin-bottom: 2rem;
    }
    
    .stat-card {
      background: white;
      padding: 1.5rem;
      border-radius: 1rem;
      text-align: center;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      transition: transform 0.3s;
    }
    
    .stat-card:hover {
      transform: translateY(-5px);
    }
    
    .stat-value {
      font-size: 2.5rem;
      font-weight: bold;
      color: #3498db;
      margin-bottom: 0.5rem;
    }
    
    .stat-label {
      color: #7f8c8d;
      font-size: 0.9rem;
    }
    
    /* Демонстрация пайпов */
    .pipes-demo {
      background: white;
      border-radius: 1rem;
      padding: 2rem;
      margin-bottom: 2rem;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    
    .pipes-demo h2 {
      color: #2c3e50;
      margin-bottom: 1.5rem;
      font-size: 1.5rem;
    }
    
    .demo-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
    }
    
    .demo-card {
      background: #f8f9fa;
      padding: 1.5rem;
      border-radius: 0.75rem;
      border: 1px solid #e9ecef;
    }
    
    .demo-card h3 {
      color: #2c3e50;
      margin-bottom: 1rem;
      font-size: 1.2rem;
    }
    
    .demo-item {
      padding: 0.75rem;
      background: white;
      border-radius: 0.5rem;
      margin-bottom: 0.75rem;
      border-left: 4px solid #3498db;
    }
    
    .demo-item strong {
      color: #2c3e50;
      display: block;
      margin-bottom: 0.25rem;
      font-size: 0.9rem;
    }
    
    /* Список мероприятий */
    .events-list {
      background: white;
      border-radius: 1rem;
      padding: 2rem;
      margin-bottom: 2rem;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    
    .events-list h2 {
      color: #2c3e50;
      margin-bottom: 1.5rem;
      font-size: 1.5rem;
    }
    
    .empty-state {
      text-align: center;
      padding: 3rem;
      color: #7f8c8d;
      background: #f8f9fa;
      border-radius: 0.75rem;
    }
    
    .event-card {
      background: #f8f9fa;
      border-radius: 1rem;
      padding: 1.5rem;
      margin-bottom: 1rem;
      border: 2px solid transparent;
      transition: all 0.3s;
    }
    
    .event-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 12px rgba(0, 0, 0, 0.1);
    }
    
    .event-card.upcoming {
      border-color: #3498db;
    }
    
    .event-card.ongoing {
      border-color: #2ecc71;
    }
    
    .event-card.completed {
      border-color: #95a5a6;
      opacity: 0.8;
    }
    
    .event-card.cancelled {
      border-color: #e74c3c;
      opacity: 0.6;
    }
    
    .event-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }
    
    .event-category {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 1.2rem;
    }
    
    .category-text {
      font-size: 0.9rem;
      color: #7f8c8d;
      background: white;
      padding: 0.25rem 0.75rem;
      border-radius: 1rem;
    }
    
    .event-rating {
      color: #f1c40f;
      font-size: 1.2rem;
    }
    
    .event-title {
      color: #2c3e50;
      margin-bottom: 0.75rem;
      font-size: 1.25rem;
    }
    
    .event-description {
      color: #7f8c8d;
      line-height: 1.5;
      margin-bottom: 1.5rem;
    }
    
    .event-details {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    
    .detail {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    
    .detail-label {
      color: #7f8c8d;
      font-size: 0.8rem;
    }
    
    .detail-value {
      color: #2c3e50;
      font-weight: 500;
    }
    
    .event-footer {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    
    .status-badge {
      display: inline-block;
      padding: 0.5rem 1rem;
      border-radius: 2rem;
      font-size: 0.85rem;
      font-weight: 500;
      text-align: center;
      align-self: flex-start;
    }
    
    .status-badge.upcoming {
      background: #d6eaf8;
      color: #2874a6;
    }
    
    .status-badge.ongoing {
      background: #d5f4e6;
      color: #1e8449;
    }
    
    .status-badge.completed {
      background: #e5e8e8;
      color: #5d6d7e;
    }
    
    .status-badge.cancelled {
      background: #fadbd8;
      color: #922b21;
    }
    
    .progress-bar {
      height: 8px;
      background: #e9ecef;
      border-radius: 4px;
      overflow: hidden;
    }
    
    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #3498db, #2ecc71);
      border-radius: 4px;
      transition: width 0.5s ease;
    }
    
    /* Создание мероприятия */
    .create-event {
      background: white;
      border-radius: 1rem;
      padding: 2rem;
      margin-bottom: 2rem;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    
    .create-event h2 {
      color: #2c3e50;
      margin-bottom: 1.5rem;
      font-size: 1.5rem;
    }
    
    .create-form {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    
    .form-input,
    .form-textarea,
    .form-select {
      padding: 0.75rem 1rem;
      border: 2px solid #ddd;
      border-radius: 0.75rem;
      font-size: 1rem;
      transition: all 0.3s;
    }
    
    .form-input:focus,
    .form-textarea:focus,
    .form-select:focus {
      outline: none;
      border-color: #3498db;
      box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.2);
    }
    
    .form-textarea {
      resize: vertical;
      min-height: 80px;
    }
    
    .form-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }
    
    .create-btn {
      padding: 1rem;
      background: linear-gradient(135deg, #3498db 0%, #2ecc71 100%);
      color: white;
      border: none;
      border-radius: 0.75rem;
      font-size: 1.1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s;
    }
    
    .create-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 12px rgba(52, 152, 219, 0.3);
    }
    
    /* Информация о пайпах */
    .pipes-info {
      background: white;
      border-radius: 1rem;
      padding: 2rem;
      margin-bottom: 2rem;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    
    .pipes-info h2 {
      color: #2c3e50;
      margin-bottom: 1.5rem;
      font-size: 1.5rem;
    }
    
    .pipes-list {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 2rem;
    }
    
    .pipe-item h4 {
      color: #2c3e50;
      margin-bottom: 1rem;
      font-size: 1.1rem;
    }
    
    .pipe-item ul {
      list-style: none;
      padding-left: 0;
    }
    
    .pipe-item li {
      padding: 0.5rem 0;
      border-bottom: 1px solid #eee;
      color: #7f8c8d;
    }
    
    .pipe-item li:last-child {
      border-bottom: none;
    }
    
    .pipe-item code {
      background: #f8f9fa;
      padding: 0.2rem 0.4rem;
      border-radius: 0.25rem;
      font-family: monospace;
      color: #3498db;
    }
    
    /* Футер */
    .footer {
      text-align: center;
      padding: 2rem;
      color: #7f8c8d;
      background: white;
      border-radius: 1rem;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    
    .footer p {
      margin: 0.5rem 0;
    }
    
    /* Адаптивность */
    @media (max-width: 768px) {
      .app {
        padding: 0.5rem;
      }
      
      .header h1 {
        font-size: 2rem;
      }
      
      .controls {
        flex-direction: column;
      }
      
      .search-box,
      .sort-controls {
        min-width: 100%;
      }
      
      .form-row {
        grid-template-columns: 1fr;
      }
      
      .event-details {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class AppComponent {
  // Данные для демонстрации
  sampleDate = new Date();
  samplePrice = 1500;
  sampleRating = 4.3;
  sampleText = 'Angular Pipes - мощный инструмент для форматирования данных';
  sampleParticipants = 42;
  
  // Фильтры
  searchFilter = '';
  sortBy = 'date';
  
  // Новое мероприятие
  newEvent = {
    title: '',
    description: '',
    dateString: '',
    maxParticipants: 50,
    price: 0,
    location: '',
    category: 'конференция',
    status: 'upcoming' as const
  };
  
  // Мероприятия
  events: Event[] = [
    {
      id: 1,
      title: 'Конференция по веб-разработке',
      description: 'Ежегодная конференция для frontend и backend разработчиков с мастер-классами и воркшопами',
      date: new Date(Date.now() + 86400000 * 2), // Через 2 дня
      participants: 85,
      maxParticipants: 100,
      status: 'upcoming',
      rating: 4.8,
      price: 2500,
      location: 'Москва, Крокус Сити',
      category: 'конференция'
    },
    {
      id: 2,
      title: 'Воркшоп по Angular',
      description: 'Практический воркшоп по созданию SPA приложений на Angular 17+',
      date: new Date(Date.now() + 3600000 * 2), // Через 2 часа
      participants: 24,
      maxParticipants: 30,
      status: 'ongoing',
      rating: 4.9,
      price: 5000,
      location: 'Онлайн',
      category: 'воркшоп'
    },
    {
      id: 3,
      title: 'Мастер-класс по UI/UX дизайну',
      description: 'Создание современных интерфейсов и пользовательских сценариев',
      date: new Date(Date.now() - 86400000 * 1), // Вчера
      participants: 45,
      maxParticipants: 50,
      status: 'completed',
      rating: 4.7,
      price: 3000,
      location: 'Санкт-Петербург, Ленэкспо',
      category: 'мастер-класс'
    },
    {
      id: 4,
      title: 'Вебинар по TypeScript',
      description: 'Продвинутые возможности TypeScript для разработчиков',
      date: new Date(Date.now() + 86400000 * 7), // Через неделю
      participants: 120,
      maxParticipants: 200,
      status: 'upcoming',
      rating: 4.6,
      price: 0,
      location: 'Онлайн',
      category: 'вебинар'
    },
    {
      id: 5,
      title: 'Хакатон по инновациям',
      description: '48-часовой марафон по созданию инновационных проектов',
      date: new Date(Date.now() - 86400000 * 3), // 3 дня назад
      participants: 15,
      maxParticipants: 20,
      status: 'cancelled',
      rating: 4.4,
      price: 0,
      location: 'Москва, Сколково',
      category: 'хакатон'
    },
    {
      id: 6,
      title: 'Встреча IT-сообщества',
      description: 'Неформальная встреча разработчиков для обмена опытом',
      date: new Date(Date.now() + 86400000 * 1), // Завтра
      participants: 35,
      maxParticipants: 40,
      status: 'upcoming',
      rating: 4.5,
      price: 500,
      location: 'Москва, Коворкинг',
      category: 'встреча'
    }
  ];
  
  // Вычисляемые свойства
  get filteredEvents(): Event[] {
    let sorted = [...this.events];
    
    switch(this.sortBy) {
      case 'date':
        sorted.sort((a, b) => a.date.getTime() - b.date.getTime());
        break;
      case 'participants':
        sorted.sort((a, b) => b.participants - a.participants);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'title':
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }
    
    return sorted;
  }
  
  get totalParticipants(): number {
    return this.events.reduce((sum, event) => sum + event.participants, 0);
  }
  
  get averageRating(): number {
    if (this.events.length === 0) return 0;
    const sum = this.events.reduce((sum, event) => sum + event.rating, 0);
    return sum / this.events.length;
  }
  
  // Методы
  getUpcomingEvents(): Event[] {
    const now = new Date();
    return this.events.filter(event => 
      event.status === 'upcoming' && event.date > now
    );
  }
  
  addEvent(): void {
    if (!this.newEvent.title.trim()) {
      alert('Введите название мероприятия');
      return;
    }
    
    const newEvent: Event = {
      id: this.events.length + 1,
      title: this.newEvent.title,
      description: this.newEvent.description,
      date: this.newEvent.dateString ? new Date(this.newEvent.dateString) : new Date(Date.now() + 86400000),
      participants: 0,
      maxParticipants: this.newEvent.maxParticipants,
      status: this.newEvent.status,
      rating: 4.0,
      price: this.newEvent.price,
      location: this.newEvent.location || 'Не указано',
      category: this.newEvent.category
    };
    
    this.events.unshift(newEvent);
    
    // Сброс формы
    this.newEvent = {
      title: '',
      description: '',
      dateString: '',
      maxParticipants: 50,
      price: 0,
      location: '',
      category: 'конференция',
      status: 'upcoming'
    };
    
    alert('Мероприятие создано!');
  }
}