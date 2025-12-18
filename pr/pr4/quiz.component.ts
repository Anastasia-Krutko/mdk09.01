import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CourseService } from '../../services/course.service';

@Component({
  selector: 'app-quiz',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="quiz-container" *ngIf="quiz">
      <!-- Заголовок -->
      <div class="quiz-header">
        <h1>📝 {{ quiz.title }}</h1>
        <div class="quiz-meta">
          <span>Вопросов: {{ quiz.questions.length }}</span>
          <span>Проходной балл: {{ quiz.passingScore }}%</span>
          <span *ngIf="quiz.completed">
            Ваш результат: {{ quiz.userScore }}%
          </span>
        </div>
      </div>
      
      <!-- Прогресс -->
      <div class="quiz-progress">
        <div class="progress-bar">
          <div 
            class="progress-fill" 
            [style.width.%]="(currentQuestionIndex + 1) / quiz.questions.length * 100">
          </div>
        </div>
        <div class="progress-text">
          Вопрос {{ currentQuestionIndex + 1 }} из {{ quiz.questions.length }}
        </div>
      </div>
      
      <!-- Вопросы -->
      <div *ngIf="!quizCompleted && quiz.questions[currentQuestionIndex]">
        <div class="question-card">
          <h2 class="question-text">
            {{ quiz.questions[currentQuestionIndex].text }}
          </h2>
          
          <div class="options-grid">
            <label 
              *ngFor="let option of quiz.questions[currentQuestionIndex].options"
              class="option-label"
              [class.selected]="userAnswers[quiz.questions[currentQuestionIndex].id] === option.id">
              
              <input 
                type="radio" 
                [name]="quiz.questions[currentQuestionIndex].id"
                [value]="option.id"
                [(ngModel)]="userAnswers[quiz.questions[currentQuestionIndex].id]">
              
              <span class="option-text">{{ option.text }}</span>
            </label>
          </div>
        </div>
        
        <!-- Навигация -->
        <div class="quiz-navigation">
          <button 
            class="nav-btn"
            *ngIf="currentQuestionIndex > 0"
            (click)="previousQuestion()">
            ← Назад
          </button>
          
          <div class="spacer"></div>
          
          <button 
            class="nav-btn primary"
            *ngIf="currentQuestionIndex < quiz.questions.length - 1"
            (click)="nextQuestion()"
            [disabled]="!userAnswers[quiz.questions[currentQuestionIndex].id]">
            Далее →
          </button>
          
          <button 
            class="nav-btn success"
            *ngIf="currentQuestionIndex === quiz.questions.length - 1"
            (click)="submitQuiz()"
            [disabled]="!userAnswers[quiz.questions[currentQuestionIndex].id]">
            Завершить тест
          </button>
        </div>
      </div>
      
      <!-- Результаты -->
      <div *ngIf="quizCompleted" class="results-card">
        <div class="result-header" [class.passed]="passed" [class.failed]="!passed">
          <h2>
            {{ passed ? '🎉 Поздравляем!' : '😔 Попробуйте еще раз' }}
          </h2>
          <div class="result-score">
            Ваш результат: <strong>{{ finalScore }}%</strong>
          </div>
          <div class="result-message">
            {{ passed 
              ? 'Вы успешно прошли тест!' 
              : `Для прохождения нужно ${quiz.passingScore}%` 
            }}
          </div>
        </div>
        
        <div class="result-details">
          <h3>Подробные результаты:</h3>
          
          <div *ngFor="let question of quiz.questions; let i = index" class="question-result">
            <div class="question-result-header">
              <span class="question-number">Вопрос {{ i + 1 }}</span>
              <span 
                class="result-icon"
                [class.correct]="question.userAnswerId === question.correctAnswerId"
                [class.incorrect]="question.userAnswerId !== question.correctAnswerId">
                {{ question.userAnswerId === question.correctAnswerId ? '✅' : '❌' }}
              </span>
            </div>
            
            <p class="question-text">{{ question.text }}</p>
            
            <div class="answer-comparison">
              <div class="answer correct">
                <span class="answer-label">Правильный ответ:</span>
                <span class="answer-text">
                  {{ getOptionText(question.correctAnswerId, question.options) }}
                </span>
              </div>
              
              <div 
                *ngIf="question.userAnswerId && question.userAnswerId !== question.correctAnswerId"
                class="answer user">
                <span class="answer-label">Ваш ответ:</span>
                <span class="answer-text">
                  {{ getOptionText(question.userAnswerId, question.options) }}
                </span>
              </div>
            </div>
          </div>
        </div>
        
        <div class="result-actions">
          <button class="nav-btn" (click)="retryQuiz()">
            🔄 Пройти заново
          </button>
          <button class="nav-btn primary" (click)="goBackToLesson()">
            ← Вернуться к уроку
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .quiz-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 1rem;
    }
    
    .quiz-header {
      text-align: center;
      margin-bottom: 2rem;
    }
    
    .quiz-header h1 {
      color: #1f2937;
      margin-bottom: 1rem;
    }
    
    .quiz-meta {
      display: flex;
      justify-content: center;
      gap: 2rem;
      color: #6b7280;
    }
    
    .quiz-progress {
      margin-bottom: 2rem;
    }
    
    .progress-bar {
      height: 8px;
      background: #e5e7eb;
      border-radius: 4px;
      overflow: hidden;
      margin-bottom: 0.5rem;
    }
    
    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #4f46e5, #7c3aed);
      border-radius: 4px;
      transition: width 0.3s ease;
    }
    
    .progress-text {
      text-align: center;
      color: #6b7280;
      font-size: 0.875rem;
    }
    
    .question-card {
      background: white;
      border-radius: 1rem;
      padding: 2rem;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
      margin-bottom: 2rem;
    }
    
    .question-text {
      margin: 0 0 1.5rem 0;
      color: #1f2937;
      font-size: 1.25rem;
      line-height: 1.4;
    }
    
    .options-grid {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    
    .option-label {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem;
      border: 2px solid #e5e7eb;
      border-radius: 0.75rem;
      cursor: pointer;
      transition: all 0.2s;
    }
    
    .option-label:hover {
      border-color: #4f46e5;
      background: #f5f3ff;
    }
    
    .option-label.selected {
      border-color: #4f46e5;
      background: #f5f3ff;
    }
    
    .option-label input {
      width: 1.125rem;
      height: 1.125rem;
      cursor: pointer;
    }
    
    .option-text {
      flex: 1;
      color: #374151;
    }
    
    .quiz-navigation {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .nav-btn {
      padding: 0.75rem 1.5rem;
      border: 1px solid #e5e7eb;
      background: white;
      border-radius: 0.5rem;
      font-size: 1rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
    }
    
    .nav-btn:hover:not(:disabled) {
      border-color: #4f46e5;
      color: #4f46e5;
    }
    
    .nav-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    
    .nav-btn.primary {
      background: #4f46e5;
      color: white;
      border: none;
    }
    
    .nav-btn.primary:hover:not(:disabled) {
      opacity: 0.9;
    }
    
    .nav-btn.success {
      background: #10b981;
      color: white;
      border: none;
    }
    
    .spacer {
      flex: 1;
    }
    
    .results-card {
      background: white;
      border-radius: 1rem;
      padding: 2rem;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }
    
    .result-header {
      text-align: center;
      padding: 2rem;
      border-radius: 0.75rem;
      margin-bottom: 2rem;
    }
    
    .result-header.passed {
      background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
      color: #065f46;
    }
    
    .result-header.failed {
      background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
      color: #991b1b;
    }
    
    .result-header h2 {
      margin: 0 0 1rem 0;
    }
    
    .result-score {
      font-size: 1.5rem;
      margin-bottom: 0.5rem;
    }
    
    .result-message {
      font-size: 1.125rem;
    }
    
    .result-details {
      margin-bottom: 2rem;
    }
    
    .result-details h3 {
      color: #1f2937;
      margin-bottom: 1.5rem;
    }
    
    .question-result {
      padding: 1.5rem;
      border: 1px solid #e5e7eb;
      border-radius: 0.75rem;
      margin-bottom: 1rem;
    }
    
    .question-result-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }
    
    .question-number {
      font-weight: 600;
      color: #374151;
    }
    
    .result-icon.correct {
      color: #10b981;
    }
    
    .result-icon.incorrect {
      color: #ef4444;
    }
    
    .question-text {
      color: #374151;
      margin-bottom: 1rem;
    }
    
    .answer-comparison {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    
    .answer {
      padding: 0.75rem;
      border-radius: 0.5rem;
    }
    
    .answer.correct {
      background: #d1fae5;
      border: 1px solid #a7f3d0;
    }
    
    .answer.user {
      background: #fee2e2;
      border: 1px solid #fecaca;
    }
    
    .answer-label {
      display: block;
      font-size: 0.875rem;
      color: #6b7280;
      margin-bottom: 0.25rem;
    }
    
    .answer-text {
      font-weight: 500;
      color: #1f2937;
    }
    
    .result-actions {
      display: flex;
      justify-content: center;
      gap: 1rem;
    }
  `]
})
export class QuizComponent implements OnInit {
  quiz: any = null;
  currentQuestionIndex = 0;
  userAnswers: { [questionId: string]: string } = {};
  quizCompleted = false;
  finalScore = 0;
  passed = false;
  
  private courseId = '';
  private lessonId = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private courseService: CourseService
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      this.courseId = params.get('courseId') || '';
      this.lessonId = params.get('lessonId') || '';
      
      if (this.courseId && this.lessonId) {
        this.loadQuiz();
      }
    });
  }

  loadQuiz() {
    const course = this.courseService.getCourse(this.courseId);
    if (!course) return;
    
    const lesson = course.lessons.find(l => l.id === this.lessonId);
    if (!lesson || !lesson.quiz) return;
    
    this.quiz = { ...lesson.quiz };
    
    // Сброс пользовательских ответов
    this.userAnswers = {};
    this.quizCompleted = false;
    this.currentQuestionIndex = 0;
    
    // Если тест уже пройден, показываем результаты
    if (this.quiz.completed) {
      this.showResults();
    }
  }

  nextQuestion() {
    if (this.currentQuestionIndex < this.quiz.questions.length - 1) {
      this.currentQuestionIndex++;
    }
  }

  previousQuestion() {
    if (this.currentQuestionIndex > 0) {
      this.currentQuestionIndex--;
    }
  }

  submitQuiz() {
    this.finalScore = this.courseService.submitQuiz(
      this.courseId,
      this.lessonId,
      this.quiz.id,
      this.userAnswers
    );
    
    this.passed = this.finalScore >= this.quiz.passingScore;
    this.quizCompleted = true;
    this.quiz.completed = true;
    this.quiz.userScore = this.finalScore;
  }

  showResults() {
    if (!this.quiz) return;
    
    this.quizCompleted = true;
    this.finalScore = this.quiz.userScore || 0;
    this.passed = this.finalScore >= this.quiz.passingScore;
    
    // Заполняем userAnswers для отображения
    this.quiz.questions.forEach((q: any) => {
      if (q.userAnswerId) {
        this.userAnswers[q.id] = q.userAnswerId;
      }
    });
  }

  retryQuiz() {
    // Сброс ответов
    this.userAnswers = {};
    this.quizCompleted = false;
    this.currentQuestionIndex = 0;
    
    // Сброс теста в сервисе
    const course = this.courseService.getCourse(this.courseId);
    if (course) {
      const lesson = course.lessons.find(l => l.id === this.lessonId);
      if (lesson?.quiz) {
        lesson.quiz.completed = false;
        lesson.quiz.userScore = undefined;
        lesson.quiz.questions.forEach((q: any) => {
          q.userAnswerId = undefined;
        });
      }
    }
    
    this.loadQuiz();
  }

  goBackToLesson() {
    this.router.navigate(['/lesson', this.courseId, this.lessonId]);
  }

  getOptionText(optionId: string, options: any[]): string {
    const option = options.find(o => o.id === optionId);
    return option ? option.text : '';
  }
}