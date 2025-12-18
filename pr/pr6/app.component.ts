import { 
    Component, 
    Directive, 
    ElementRef, 
    HostListener, 
    Input, 
    Output, 
    EventEmitter,
    OnInit,
    OnDestroy,
    Renderer2,
    TemplateRef,
    ViewContainerRef
  } from '@angular/core';
  import { CommonModule } from '@angular/common';
  import { FormsModule } from '@angular/forms';
  
  // ============ АТРИБУТНЫЕ ДИРЕКТИВЫ ============
  
  // 1. Директива игрового таймера
  @Directive({
    selector: '[gameTimer]',
    standalone: true
  })
  export class GameTimerDirective implements OnInit, OnDestroy {
    @Input() duration: number = 60; // секунды
    @Input() autoStart: boolean = true;
    @Output() timeUpdate = new EventEmitter<number>();
    @Output() timeEnd = new EventEmitter<void>();
    
    private timeLeft: number = 0;
    private timer: any;
    private isRunning: boolean = false;
    private lastUpdate: number = 0;
  
    constructor(
      private el: ElementRef,
      private renderer: Renderer2
    ) {}
  
    ngOnInit() {
      this.timeLeft = this.duration;
      this.updateDisplay();
      
      if (this.autoStart) {
        this.startTimer();
      }
    }
  
    ngOnDestroy() {
      this.stopTimer();
    }
  
    @HostListener('click')
    toggleTimer() {
      if (this.isRunning) {
        this.stopTimer();
      } else {
        this.startTimer();
      }
    }
  
    startTimer() {
      if (this.isRunning || this.timeLeft <= 0) return;
      
      this.isRunning = true;
      this.lastUpdate = Date.now();
      
      this.timer = setInterval(() => {
        const now = Date.now();
        const delta = (now - this.lastUpdate) / 1000; // в секундах
        this.lastUpdate = now;
        
        this.timeLeft = Math.max(0, this.timeLeft - delta);
        this.updateDisplay();
        
        this.timeUpdate.emit(this.timeLeft);
        
        if (this.timeLeft <= 0) {
          this.stopTimer();
          this.timeEnd.emit();
          this.renderer.addClass(this.el.nativeElement, 'timer-ended');
        }
      }, 100);
    }
  
    stopTimer() {
      this.isRunning = false;
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    }
  
    resetTimer() {
      this.stopTimer();
      this.timeLeft = this.duration;
      this.updateDisplay();
      this.renderer.removeClass(this.el.nativeElement, 'timer-ended');
    }
  
    private updateDisplay() {
      const minutes = Math.floor(this.timeLeft / 60);
      const seconds = Math.floor(this.timeLeft % 60);
      const display = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
      
      this.renderer.setProperty(this.el.nativeElement, 'textContent', display);
      
      // Изменение цвета при низком времени
      if (this.timeLeft < 10) {
        this.renderer.addClass(this.el.nativeElement, 'timer-warning');
      } else {
        this.renderer.removeClass(this.el.nativeElement, 'timer-warning');
      }
    }
  }
  
  // 2. Директива счета очков
  @Directive({
    selector: '[gameScore]',
    standalone: true
  })
  export class GameScoreDirective implements OnInit {
    @Input() initialScore: number = 0;
    @Input() maxScore: number = 9999;
    @Output() scoreChange = new EventEmitter<number>();
    
    private score: number = 0;
    private animationTimeout: any;
  
    constructor(
      private el: ElementRef,
      private renderer: Renderer2
    ) {}
  
    ngOnInit() {
      this.score = this.initialScore;
      this.updateDisplay();
    }
  
    @HostListener('click', ['$event'])
    addPoints(event: MouseEvent) {
      const points = event.shiftKey ? 100 : event.altKey ? 50 : 10;
      this.addScore(points);
    }
  
    addScore(points: number) {
      const oldScore = this.score;
      this.score = Math.min(this.maxScore, this.score + points);
      
      if (this.score !== oldScore) {
        this.animateScoreChange(oldScore, this.score);
        this.scoreChange.emit(this.score);
      }
    }
  
    resetScore() {
      this.score = 0;
      this.updateDisplay();
      this.scoreChange.emit(this.score);
    }
  
    private updateDisplay() {
      this.renderer.setProperty(
        this.el.nativeElement, 
        'textContent', 
        `Score: ${this.score.toString().padStart(4, '0')}`
      );
    }
  
    private animateScoreChange(oldScore: number, newScore: number) {
      // Анимация изменения
      this.renderer.addClass(this.el.nativeElement, 'score-changing');
      
      if (this.animationTimeout) {
        clearTimeout(this.animationTimeout);
      }
      
      this.updateDisplay();
      
      this.animationTimeout = setTimeout(() => {
        this.renderer.removeClass(this.el.nativeElement, 'score-changing');
      }, 300);
    }
  }
  
  // 3. Директива анимации спрайтов
  @Directive({
    selector: '[spriteAnimation]',
    standalone: true
  })
  export class SpriteAnimationDirective implements OnInit, OnDestroy {
    @Input() spriteSheet: string = '';
    @Input() frameWidth: number = 64;
    @Input() frameHeight: number = 64;
    @Input() framesPerRow: number = 4;
    @Input() totalFrames: number = 16;
    @Input() frameDuration: number = 100; // ms
    @Input() playOnHover: boolean = false;
    
    private currentFrame: number = 0;
    private animationInterval: any;
    private isPlaying: boolean = false;
  
    constructor(
      private el: ElementRef,
      private renderer: Renderer2
    ) {}
  
    ngOnInit() {
      if (this.spriteSheet) {
        this.renderer.setStyle(this.el.nativeElement, 'background-image', `url(${this.spriteSheet})`);
        this.renderer.setStyle(this.el.nativeElement, 'background-repeat', 'no-repeat');
        this.renderer.setStyle(this.el.nativeElement, 'width', `${this.frameWidth}px`);
        this.renderer.setStyle(this.el.nativeElement, 'height', `${this.frameHeight}px`);
        this.updateFrame();
      }
      
      if (this.playOnHover) {
        this.renderer.setStyle(this.el.nativeElement, 'cursor', 'pointer');
      }
    }
  
    ngOnDestroy() {
      this.stopAnimation();
    }
  
    @HostListener('mouseenter')
    onMouseEnter() {
      if (this.playOnHover) {
        this.startAnimation();
      }
    }
  
    @HostListener('mouseleave')
    onMouseLeave() {
      if (this.playOnHover) {
        this.stopAnimation();
        this.resetAnimation();
      }
    }
  
    @HostListener('click')
    toggleAnimation() {
      if (this.isPlaying) {
        this.stopAnimation();
      } else {
        this.startAnimation();
      }
    }
  
    startAnimation() {
      if (this.isPlaying) return;
      
      this.isPlaying = true;
      this.animationInterval = setInterval(() => {
        this.currentFrame = (this.currentFrame + 1) % this.totalFrames;
        this.updateFrame();
      }, this.frameDuration);
    }
  
    stopAnimation() {
      this.isPlaying = false;
      if (this.animationInterval) {
        clearInterval(this.animationInterval);
        this.animationInterval = null;
      }
    }
  
    resetAnimation() {
      this.currentFrame = 0;
      this.updateFrame();
    }
  
    private updateFrame() {
      const row = Math.floor(this.currentFrame / this.framesPerRow);
      const col = this.currentFrame % this.framesPerRow;
      
      const x = -col * this.frameWidth;
      const y = -row * this.frameHeight;
      
      this.renderer.setStyle(
        this.el.nativeElement,
        'background-position',
        `${x}px ${y}px`
      );
    }
  }
  
  // 4. Директива коллизии объектов
  @Directive({
    selector: '[gameCollision]',
    standalone: true
  })
  export class GameCollisionDirective implements OnInit, OnDestroy {
    @Input() collisionType: 'box' | 'circle' = 'box';
    @Input() isStatic: boolean = false;
    @Input() collisionGroup: string = 'default';
    @Output() collisionStart = new EventEmitter<CollisionEvent>();
    @Output() collisionEnd = new EventEmitter<CollisionEvent>();
    
    private static allColliders: GameCollisionDirective[] = [];
    private collisionCheckInterval: any;
    private collidingWith: Set<GameCollisionDirective> = new Set();
    private position = { x: 0, y: 0 };
    private size = { width: 0, height: 0 };
  
    constructor(
      private el: ElementRef,
      private renderer: Renderer2
    ) {}
  
    ngOnInit() {
      // Регистрируем коллайдер
      GameCollisionDirective.allColliders.push(this);
      
      // Получаем начальную позицию и размер
      this.updateBounds();
      
      // Запускаем проверку коллизий
      if (!this.isStatic) {
        this.collisionCheckInterval = setInterval(() => {
          this.checkCollisions();
        }, 50); // Проверка каждые 50ms
      }
      
      // Отслеживаем перемещение
      this.renderer.listen(this.el.nativeElement, 'transitionend', () => {
        this.updateBounds();
      });
    }
  
    ngOnDestroy() {
      // Удаляем из списка коллайдеров
      const index = GameCollisionDirective.allColliders.indexOf(this);
      if (index > -1) {
        GameCollisionDirective.allColliders.splice(index, 1);
      }
      
      // Останавливаем проверку
      if (this.collisionCheckInterval) {
        clearInterval(this.collisionCheckInterval);
      }
    }
  
    @HostListener('mousedown', ['$event'])
    startDrag(event: MouseEvent) {
      if (this.isStatic) return;
      
      const startX = event.clientX;
      const startY = event.clientY;
      const startLeft = this.position.x;
      const startTop = this.position.y;
      
      const onMouseMove = (moveEvent: MouseEvent) => {
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;
        
        this.position.x = startLeft + dx;
        this.position.y = startTop + dy;
        
        this.renderer.setStyle(this.el.nativeElement, 'left', `${this.position.x}px`);
        this.renderer.setStyle(this.el.nativeElement, 'top', `${this.position.y}px`);
        
        this.checkCollisions();
      };
      
      const onMouseUp = () => {
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
      };
      
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    }
  
    private updateBounds() {
      const rect = this.el.nativeElement.getBoundingClientRect();
      this.position.x = rect.left;
      this.position.y = rect.top;
      this.size.width = rect.width;
      this.size.height = rect.height;
    }
  
    private checkCollisions() {
      this.updateBounds();
      
      GameCollisionDirective.allColliders.forEach(other => {
        if (other === this) return;
        if (this.collisionGroup === other.collisionGroup) return;
        
        const isColliding = this.checkCollisionWith(other);
        
        if (isColliding && !this.collidingWith.has(other)) {
          // Начало коллизии
          this.collidingWith.add(other);
          this.collisionStart.emit({
            source: this,
            target: other,
            position: this.position
          });
          
          // Визуальная обратная связь
          this.renderer.addClass(this.el.nativeElement, 'colliding');
        } else if (!isColliding && this.collidingWith.has(other)) {
          // Конец коллизии
          this.collidingWith.delete(other);
          this.collisionEnd.emit({
            source: this,
            target: other,
            position: this.position
          });
          
          if (this.collidingWith.size === 0) {
            this.renderer.removeClass(this.el.nativeElement, 'colliding');
          }
        }
      });
    }
  
    private checkCollisionWith(other: GameCollisionDirective): boolean {
      if (this.collisionType === 'box' && other.collisionType === 'box') {
        // AABB коллизия (Axis-Aligned Bounding Box)
        return !(
          this.position.x + this.size.width < other.position.x ||
          other.position.x + other.size.width < this.position.x ||
          this.position.y + this.size.height < other.position.y ||
          other.position.y + other.size.height < this.position.y
        );
      }
      
      // Для простоты используем AABB для всех типов
      return !(
        this.position.x + this.size.width < other.position.x ||
        other.position.x + other.size.width < this.position.x ||
        this.position.y + this.size.height < other.position.y ||
        other.position.y + other.size.height < this.position.y
      );
    }
  }
  
  interface CollisionEvent {
    source: GameCollisionDirective;
    target: GameCollisionDirective;
    position: { x: number; y: number };
  }
  
  // ============ СТРУКТУРНЫЕ ДИРЕКТИВЫ ============
  
  // 5. Директива для условного отображения элементов игры
  @Directive({
    selector: '[gameIf]',
    standalone: true
  })
  export class GameIfDirective {
    private hasView = false;
  
    constructor(
      private templateRef: TemplateRef<any>,
      private viewContainer: ViewContainerRef
    ) {}
  
    @Input() set gameIf(condition: boolean) {
      if (condition && !this.hasView) {
        this.viewContainer.createEmbeddedView(this.templateRef);
        this.hasView = true;
      } else if (!condition && this.hasView) {
        this.viewContainer.clear();
        this.hasView = false;
      }
    }
  }
  
  // 6. Директива для повторения игровых объектов
  @Directive({
    selector: '[gameRepeat]',
    standalone: true
  })
  export class GameRepeatDirective {
    constructor(
      private templateRef: TemplateRef<any>,
      private viewContainer: ViewContainerRef
    ) {}
  
    @Input() set gameRepeat(times: number) {
      this.viewContainer.clear();
      
      for (let i = 0; i < times; i++) {
        const context = {
          $implicit: i,
          index: i,
          even: i % 2 === 0,
          odd: i % 2 === 1,
          first: i === 0,
          last: i === times - 1
        };
        
        this.viewContainer.createEmbeddedView(this.templateRef, context);
      }
    }
  }
  
  // 7. Директива для жизней игрока
  @Directive({
    selector: '[gameLives]',
    standalone: true
  })
  export class GameLivesDirective {
    constructor(
      private templateRef: TemplateRef<any>,
      private viewContainer: ViewContainerRef
    ) {}
  
    @Input() set gameLives(lives: number) {
      this.viewContainer.clear();
      
      for (let i = 0; i < lives; i++) {
        const context = {
          $implicit: i,
          remaining: lives - i,
          isLast: i === lives - 1
        };
        
        this.viewContainer.createEmbeddedView(this.templateRef, context);
      }
    }
  }
  
  // 8. Директива для уровня сложности
  @Directive({
    selector: '[gameDifficulty]',
    standalone: true
  })
  export class GameDifficultyDirective {
    constructor(
      private templateRef: TemplateRef<any>,
      private viewContainer: ViewContainerRef
    ) {}
  
    @Input() set gameDifficulty(level: 'easy' | 'medium' | 'hard') {
      this.viewContainer.clear();
      
      const context = {
        $implicit: level,
        enemies: level === 'easy' ? 3 : level === 'medium' ? 5 : 8,
        speed: level === 'easy' ? 1 : level === 'medium' ? 1.5 : 2,
        description: level === 'easy' ? 'Для новичков' : 
                     level === 'medium' ? 'Средняя сложность' : 
                     'Эксперт'
      };
      
      this.viewContainer.createEmbeddedView(this.templateRef, context);
    }
  }
  
  // ============ КОМПОНЕНТ С ДЕМОНСТРАЦИЕЙ ============
  @Component({
    selector: 'app-root',
    standalone: true,
    imports: [
      CommonModule,
      FormsModule,
      GameTimerDirective,
      GameScoreDirective,
      SpriteAnimationDirective,
      GameCollisionDirective,
      GameIfDirective,
      GameRepeatDirective,
      GameLivesDirective,
      GameDifficultyDirective
    ],
    template: `
      <div class="game-container">
        <!-- Заголовок -->
        <header class="game-header">
          <h1>🎮 Демонстрация игровых директив</h1>
          <p class="subtitle">Вариант 15 - Angular Directives для игр</p>
        </header>
        
        <!-- Панель управления -->
        <div class="controls-panel">
          <div class="control-group">
            <label>Сложность:</label>
            <select [(ngModel)]="difficulty" class="control-select">
              <option value="easy">Легкая</option>
              <option value="medium">Средняя</option>
              <option value="hard">Сложная</option>
            </select>
          </div>
          
          <div class="control-group">
            <label>Количество жизней:</label>
            <input 
              type="range" 
              [(ngModel)]="playerLives"
              min="1" 
              max="5" 
              class="control-range">
            <span>{{ playerLives }}</span>
          </div>
          
          <button class="control-btn" (click)="resetGame()">
            🔄 Сброс игры
          </button>
        </div>
        
        <!-- Игровой интерфейс -->
        <div class="game-ui">
          <!-- Таймер -->
          <div class="ui-section">
            <h3>⏱️ Игровой таймер</h3>
            <div class="timer-container">
              <div 
                class="timer-display"
                gameTimer
                [duration]="60"
                [autoStart]="false"
                (timeUpdate)="onTimeUpdate($event)"
                (timeEnd)="onTimeEnd()">
                01:00
              </div>
              <div class="timer-controls">
                <button (click)="getTimerDirective()?.startTimer()">▶️ Старт</button>
                <button (click)="getTimerDirective()?.stopTimer()">⏸️ Пауза</button>
                <button (click)="getTimerDirective()?.resetTimer()">↺ Сброс</button>
              </div>
              <p class="timer-info">
                Кликните на таймер для старта/паузы. Время: {{ currentTime | number:'1.0-0' }}с
              </p>
            </div>
          </div>
          
          <!-- Счет -->
          <div class="ui-section">
            <h3>🏆 Счет очков</h3>
            <div class="score-container">
              <div 
                class="score-display"
                gameScore
                [initialScore]="0"
                [maxScore]="9999"
                (scoreChange)="onScoreChange($event)">
                Score: 0000
              </div>
              <div class="score-controls">
                <button (click)="getScoreDirective()?.addScore(100)">+100 очков</button>
                <button (click)="getScoreDirective()?.addScore(500)">+500 очков</button>
                <button (click)="getScoreDirective()?.resetScore()">Сбросить счет</button>
              </div>
              <p class="score-info">
                Кликните на счет для добавления очков (Shift+Клик = +100, Alt+Клик = +50).
                Текущий счет: {{ currentScore }}
              </p>
            </div>
          </div>
        </div>
        
        <!-- Анимация спрайтов -->
        <div class="sprite-section">
          <h3>👾 Анимация спрайтов</h3>
          
          <div class="sprites-container">
            <div 
              class="sprite-box"
              spriteAnimation
              [spriteSheet]="spriteUrl"
              [frameWidth]="64"
              [frameHeight]="64"
              [framesPerRow]="4"
              [totalFrames]="16"
              [frameDuration]="150"
              [playOnHover]="true">
            </div>
            
            <div 
              class="sprite-box"
              spriteAnimation
              [spriteSheet]="spriteUrl"
              [frameWidth]="64"
              [frameHeight]="64"
              [framesPerRow]="4"
              [totalFrames]="16"
              [frameDuration]="100"
              [playOnHover]="false">
            </div>
            
            <div class="sprite-controls">
              <button (click)="toggleAllSprites()">
                {{ allSpritesPlaying ? '⏸️ Остановить все' : '▶️ Запустить все' }}
              </button>
              <button (click)="resetAllSprites()">↺ Сбросить анимации</button>
            </div>
            
            <p class="sprite-info">
              Наведите курсор на спрайты для анимации. Кликните для ручного управления.
            </p>
          </div>
        </div>
        
        <!-- Коллизия объектов -->
        <div class="collision-section">
          <h3>💥 Коллизия объектов</h3>
          
          <div class="collision-info">
            <p>Коллизий: {{ collisionCount }}</p>
            <p>Последняя коллизия: {{ lastCollision || 'нет' }}</p>
          </div>
          
          <div class="collision-area">
            <div 
              class="collision-object player"
              gameCollision
              [collisionType]="'circle'"
              [isStatic]="false"
              [collisionGroup]="'player'"
              (collisionStart)="onCollisionStart($event)"
              (collisionEnd)="onCollisionEnd($event)">
              🚀 Игрок
            </div>
            
            <div 
              *gameRepeat="enemyCount"
              class="collision-object enemy"
              gameCollision
              [collisionType]="'box'"
              [isStatic]="false"
              [collisionGroup]="'enemy'"
              (collisionStart)="onCollisionStart($event)"
              (collisionEnd)="onCollisionEnd($event)">
              👾 Враг {{ $implicit + 1 }}
            </div>
            
            <div 
              class="collision-object obstacle"
              gameCollision
              [collisionType]="'box'"
              [isStatic]="true"
              [collisionGroup]="'obstacle'"
              (collisionStart)="onCollisionStart($event)"
              (collisionEnd)="onCollisionEnd($event)">
              🧱 Препятствие
            </div>
            
            <div 
              class="collision-object collectible"
              gameCollision
              [collisionType]="'circle'"
              [isStatic]="false"
              [collisionGroup]="'collectible'"
              (collisionStart)="onCollisionStart($event)"
              (collisionEnd)="onCollisionEnd($event)">
              ⭐ Бонус
            </div>
          </div>
          
          <p class="collision-instructions">
            Перетаскивайте объекты (кроме препятствий) для проверки коллизий.
          </p>
        </div>
        
        <!-- Структурные директивы -->
        <div class="structural-section">
          <h3>🏗️ Структурные директивы</h3>
          
          <div class="structural-demo">
            <!-- gameIf -->
            <div class="demo-card">
              <h4>gameIf - Условное отображение</h4>
              <div *gameIf="showBonusLevel" class="bonus-level">
                🎉 БОНУСНЫЙ УРОВЕНЬ АКТИВЕН! 🎉
              </div>
              <button (click)="showBonusLevel = !showBonusLevel">
                {{ showBonusLevel ? 'Скрыть' : 'Показать' }} бонусный уровень
              </button>
            </div>
            
            <!-- gameRepeat -->
            <div class="demo-card">
              <h4>gameRepeat - Повторение объектов</h4>
              <div class="platforms-container">
                <div 
                  *gameRepeat="platformCount"
                  class="platform"
                  [style.left.px]="$implicit * 70"
                  [style.bottom.px]="$implicit * 30">
                  Платформа {{ $implicit + 1 }}
                  <span *ngIf="$first">🏁 Старт</span>
                  <span *ngIf="$last">🎯 Финиш</span>
                </div>
              </div>
              <div class="repeat-controls">
                <label>Количество платформ:</label>
                <input 
                  type="range" 
                  [(ngModel)]="platformCount"
                  min="2" 
                  max="6" 
                  class="control-range">
                <span>{{ platformCount }}</span>
              </div>
            </div>
            
            <!-- gameLives -->
            <div class="demo-card">
              <h4>gameLives - Жизни игрока</h4>
              <div class="lives-container">
                <div *gameLives="playerLives" class="life-item">
                  ❤️ Жизнь {{ $implicit + 1 }}
                  <span *ngIf="isLast">(последняя)</span>
                </div>
              </div>
              <p>Осталось жизней: {{ playerLives }}</p>
            </div>
            
            <!-- gameDifficulty -->
            <div class="demo-card">
              <h4>gameDifficulty - Уровень сложности</h4>
              <div *gameDifficulty="difficulty" class="difficulty-info">
                <h5>Уровень: {{ $implicit | uppercase }}</h5>
                <p>Врагов: {{ enemies }}</p>
                <p>Скорость: {{ speed }}x</p>
                <p>{{ description }}</p>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Информация о директивах -->
        <div class="directives-info">
          <h3>📚 Использованные директивы</h3>
          
          <div class="directives-grid">
            <div class="directive-card">
              <h4>Атрибутные директивы:</h4>
              <ul>
                <li><code>gameTimer</code> - игровой таймер с управлением</li>
                <li><code>gameScore</code> - счет очков с анимацией</li>
                <li><code>spriteAnimation</code> - анимация спрайтов</li>
                <li><code>gameCollision</code> - система коллизий</li>
              </ul>
            </div>
            
            <div class="directive-card">
              <h4>Структурные директивы:</h4>
              <ul>
                <li><code>*gameIf</code> - условное отображение</li>
                <li><code>*gameRepeat</code> - повторение элементов</li>
                <li><code>*gameLives</code> - отображение жизней</li>
                <li><code>*gameDifficulty</code> - уровень сложности</li>
              </ul>
            </div>
          </div>
          
          <div class="features-list">
            <h4>Реализованные возможности:</h4>
            <ul>
              <li>Входные параметры (<code>@Input</code>)</li>
              <li>Выходные события (<code>@Output</code>)</li>
              <li>Обработчики событий (<code>@HostListener</code>)</li>
              <li>Управление DOM (<code>Renderer2</code>)</li>
              <li>Жизненный цикл (<code>OnInit</code>, <code>OnDestroy</code>)</li>
              <li>Динамическое создание view</li>
            </ul>
          </div>
        </div>
        
        <!-- Футер -->
        <footer class="game-footer">
          <p>Проект демонстрации Angular Directives для игр. Вариант 15.</p>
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
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        background: linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%);
        color: #fff;
        min-height: 100vh;
      }
      
      .game-container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 1rem;
      }
      
      /* Заголовок */
      .game-header {
        text-align: center;
        margin-bottom: 2rem;
        padding: 2rem;
        background: rgba(0, 0, 0, 0.5);
        border-radius: 1rem;
        border: 2px solid #4f46e5;
        box-shadow: 0 0 20px rgba(79, 70, 229, 0.3);
      }
      
      .game-header h1 {
        font-size: 2.5rem;
        background: linear-gradient(45deg, #4f46e5, #ec4899);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        margin-bottom: 0.5rem;
      }
      
      .subtitle {
        color: #a5b4fc;
        font-size: 1.1rem;
      }
      
      /* Панель управления */
      .controls-panel {
        display: flex;
        gap: 1.5rem;
        margin-bottom: 2rem;
        padding: 1.5rem;
        background: rgba(0, 0, 0, 0.4);
        border-radius: 1rem;
        flex-wrap: wrap;
        align-items: center;
      }
      
      .control-group {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }
      
      .control-group label {
        color: #a5b4fc;
        font-weight: 500;
      }
      
      .control-select,
      .control-range {
        padding: 0.5rem;
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid #4f46e5;
        border-radius: 0.5rem;
        color: white;
      }
      
      .control-range {
        width: 100px;
      }
      
      .control-btn {
        padding: 0.75rem 1.5rem;
        background: linear-gradient(45deg, #ef4444, #f97316);
        color: white;
        border: none;
        border-radius: 0.75rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s;
      }
      
      .control-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 5px 15px rgba(239, 68, 68, 0.4);
      }
      
      /* Игровой интерфейс */
      .game-ui {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 2rem;
        margin-bottom: 2rem;
      }
      
      .ui-section {
        background: rgba(0, 0, 0, 0.4);
        border-radius: 1rem;
        padding: 1.5rem;
        border: 1px solid rgba(79, 70, 229, 0.3);
      }
      
      .ui-section h3 {
        color: #a5b4fc;
        margin-bottom: 1rem;
        font-size: 1.25rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }
      
      /* Таймер */
      .timer-display {
        font-size: 3rem;
        font-family: 'Courier New', monospace;
        font-weight: bold;
        background: rgba(0, 0, 0, 0.6);
        padding: 1rem 2rem;
        border-radius: 1rem;
        text-align: center;
        margin-bottom: 1rem;
        cursor: pointer;
        transition: all 0.3s;
        border: 2px solid #4f46e5;
      }
      
      .timer-display:hover {
        background: rgba(79, 70, 229, 0.2);
      }
      
      .timer-display.timer-warning {
        color: #ef4444;
        animation: pulse 1s infinite;
        border-color: #ef4444;
      }
      
      .timer-display.timer-ended {
        color: #6b7280;
        border-color: #6b7280;
      }
      
      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.7; }
      }
      
      .timer-controls {
        display: flex;
        gap: 0.5rem;
        margin-bottom: 1rem;
      }
      
      .timer-controls button {
        flex: 1;
        padding: 0.75rem;
        background: rgba(79, 70, 229, 0.3);
        color: white;
        border: 1px solid #4f46e5;
        border-radius: 0.5rem;
        cursor: pointer;
        transition: all 0.3s;
      }
      
      .timer-controls button:hover {
        background: rgba(79, 70, 229, 0.5);
        transform: translateY(-2px);
      }
      
      .timer-info {
        color: #a5b4fc;
        font-size: 0.9rem;
        margin-top: 0.5rem;
      }
      
      /* Счет */
      .score-display {
        font-size: 2.5rem;
        font-family: 'Courier New', monospace;
        font-weight: bold;
        background: linear-gradient(45deg, #10b981, #059669);
        padding: 1rem 2rem;
        border-radius: 1rem;
        text-align: center;
        margin-bottom: 1rem;
        cursor: pointer;
        transition: all 0.3s;
        border: 2px solid #10b981;
      }
      
      .score-display:hover {
        transform: scale(1.02);
      }
      
      .score-display.score-changing {
        animation: scoreChange 0.3s ease;
      }
      
      @keyframes scoreChange {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.1); }
      }
      
      .score-controls {
        display: flex;
        gap: 0.5rem;
        margin-bottom: 1rem;
      }
      
      .score-controls button {
        flex: 1;
        padding: 0.75rem;
        background: rgba(16, 185, 129, 0.3);
        color: white;
        border: 1px solid #10b981;
        border-radius: 0.5rem;
        cursor: pointer;
        transition: all 0.3s;
      }
      
      .score-controls button:hover {
        background: rgba(16, 185, 129, 0.5);
        transform: translateY(-2px);
      }
      
      .score-info {
        color: #a5b4fc;
        font-size: 0.9rem;
      }
      
      /* Спрайты */
      .sprite-section {
        background: rgba(0, 0, 0, 0.4);
        border-radius: 1rem;
        padding: 1.5rem;
        margin-bottom: 2rem;
        border: 1px solid rgba(245, 158, 11, 0.3);
      }
      
      .sprite-section h3 {
        color: #f59e0b;
        margin-bottom: 1rem;
        font-size: 1.25rem;
      }
      
      .sprites-container {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1rem;
      }
      
      .sprite-box {
        background-color: #1f2937;
        border: 2px solid #f59e0b;
        border-radius: 0.5rem;
        cursor: pointer;
        transition: all 0.3s;
      }
      
      .sprite-box:hover {
        box-shadow: 0 0 20px rgba(245, 158, 11, 0.5);
      }
      
      .sprite-controls {
        display: flex;
        gap: 0.5rem;
      }
      
      .sprite-controls button {
        padding: 0.75rem 1.5rem;
        background: rgba(245, 158, 11, 0.3);
        color: white;
        border: 1px solid #f59e0b;
        border-radius: 0.5rem;
        cursor: pointer;
        transition: all 0.3s;
      }
      
      .sprite-controls button:hover {
        background: rgba(245, 158, 11, 0.5);
        transform: translateY(-2px);
      }
      
      .sprite-info {
        color: #a5b4fc;
        font-size: 0.9rem;
        text-align: center;
      }
      
      /* Коллизии */
      .collision-section {
        background: rgba(0, 0, 0, 0.4);
        border-radius: 1rem;
        padding: 1.5rem;
        margin-bottom: 2rem;
        border: 1px solid rgba(239, 68, 68, 0.3);
      }
      
      .collision-section h3 {
        color: #ef4444;
        margin-bottom: 1rem;
        font-size: 1.25rem;
      }
      
      .collision-info {
        display: flex;
        gap: 2rem;
        margin-bottom: 1rem;
        padding: 1rem;
        background: rgba(239, 68, 68, 0.1);
        border-radius: 0.5rem;
      }
      
      .collision-area {
        position: relative;
        height: 300px;
        background: rgba(0, 0, 0, 0.6);
        border-radius: 0.75rem;
        margin-bottom: 1rem;
        border: 2px dashed #4f46e5;
        overflow: hidden;
      }
      
      .collision-object {
        position: absolute;
        padding: 1rem;
        border-radius: 0.5rem;
        font-weight: 500;
        cursor: move;
        user-select: none;
        transition: all 0.3s;
        text-align: center;
        min-width: 100px;
      }
      
      .collision-object:hover {
        transform: scale(1.05);
      }
      
      .collision-object.colliding {
        animation: collide 0.5s ease;
        box-shadow: 0 0 20px rgba(239, 68, 68, 0.7);
      }
      
      @keyframes collide {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.1); }
      }
      
      .collision-object.player {
        background: linear-gradient(45deg, #4f46e5, #7c3aed);
        top: 50px;
        left: 50px;
      }
      
      .collision-object.enemy {
        background: linear-gradient(45deg, #ef4444, #dc2626);
        top: 150px;
        left: 200px;
      }
      
      .collision-object.obstacle {
        background: linear-gradient(45deg, #6b7280, #4b5563);
        top: 100px;
        left: 350px;
        cursor: not-allowed;
      }
      
      .collision-object.collectible {
        background: linear-gradient(45deg, #f59e0b, #d97706);
        top: 200px;
        left: 500px;
      }
      
      .collision-instructions {
        color: #a5b4fc;
        font-size: 0.9rem;
        text-align: center;
      }
      
      /* Структурные директивы */
      .structural-section {
        background: rgba(0, 0, 0, 0.4);
        border-radius: 1rem;
        padding: 1.5rem;
        margin-bottom: 2rem;
        border: 1px solid rgba(16, 185, 129, 0.3);
      }
      
      .structural-section h3 {
        color: #10b981;
        margin-bottom: 1rem;
        font-size: 1.25rem;
      }
      
      .structural-demo {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 1.5rem;
      }
      
      .demo-card {
        background: rgba(0, 0, 0, 0.3);
        padding: 1.5rem;
        border-radius: 0.75rem;
        border: 1px solid rgba(255, 255, 255, 0.1);
      }
      
      .demo-card h4 {
        color: #a5b4fc;
        margin-bottom: 1rem;
        font-size: 1rem;
      }
      
      .bonus-level {
        background: linear-gradient(45deg, #f59e0b, #d97706);
        padding: 1rem;
        border-radius: 0.5rem;
        text-align: center;
        font-weight: bold;
        margin-bottom: 1rem;
        animation: glow 2s infinite;
      }
      
      @keyframes glow {
        0%, 100% { box-shadow: 0 0 10px #f59e0b; }
        50% { box-shadow: 0 0 20px #f59e0b; }
      }
      
      .demo-card button {
        width: 100%;
        padding: 0.75rem;
        background: rgba(79, 70, 229, 0.3);
        color: white;
        border: 1px solid #4f46e5;
        border-radius: 0.5rem;
        cursor: pointer;
        transition: all 0.3s;
      }
      
      .demo-card button:hover {
        background: rgba(79, 70, 229, 0.5);
      }
      
      .platforms-container {
        position: relative;
        height: 150px;
        background: rgba(0, 0, 0, 0.3);
        border-radius: 0.5rem;
        margin-bottom: 1rem;
        border: 1px dashed #a5b4fc;
      }
      
      .platform {
        position: absolute;
        padding: 0.5rem 1rem;
        background: linear-gradient(45deg, #4f46e5, #7c3aed);
        border-radius: 0.25rem;
        color: white;
        font-size: 0.9rem;
      }
      
      .repeat-controls {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-top: 1rem;
      }
      
      .lives-container {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        margin-bottom: 1rem;
      }
      
      .life-item {
        padding: 0.75rem;
        background: linear-gradient(45deg, #ef4444, #dc2626);
        border-radius: 0.5rem;
        color: white;
      }
      
      .difficulty-info {
        padding: 1rem;
        background: linear-gradient(45deg, #4f46e5, #7c3aed);
        border-radius: 0.5rem;
        color: white;
      }
      
      .difficulty-info h5 {
        margin-bottom: 0.5rem;
        font-size: 1.1rem;
      }
      
      /* Информация о директивах */
      .directives-info {
        background: rgba(0, 0, 0, 0.4);
        border-radius: 1rem;
        padding: 1.5rem;
        margin-bottom: 2rem;
      }
      
      .directives-info h3 {
        color: #a5b4fc;
        margin-bottom: 1.5rem;
        font-size: 1.25rem;
      }
      
      .directives-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 1.5rem;
        margin-bottom: 2rem;
      }
      
      .directive-card {
        background: rgba(0, 0, 0, 0.3);
        padding: 1.5rem;
        border-radius: 0.75rem;
        border: 1px solid rgba(255, 255, 255, 0.1);
      }
      
      .directive-card h4 {
        color: #4f46e5;
        margin-bottom: 1rem;
      }
      
      .directive-card ul {
        list-style: none;
        padding-left: 0;
      }
      
      .directive-card li {
        padding: 0.5rem 0;
        color: #a5b4fc;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      }
      
      .directive-card li:last-child {
        border-bottom: none;
      }
      
      .directive-card code {
        background: rgba(79, 70, 229, 0.2);
        padding: 0.2rem 0.4rem;
        border-radius: 0.25rem;
        font-family: monospace;
        color: #c7d2fe;
      }
      
      .features-list {
        background: rgba(0, 0, 0, 0.3);
        padding: 1.5rem;
        border-radius: 0.75rem;
      }
      
      .features-list h4 {
        color: #10b981;
        margin-bottom: 1rem;
      }
      
      .features-list ul {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 0.5rem;
        list-style: none;
        padding-left: 0;
      }
      
      .features-list li {
        padding: 0.5rem;
        background: rgba(255, 255, 255, 0.05);
        border-radius: 0.25rem;
        color: #a5b4fc;
      }
      
      /* Футер */
      .game-footer {
        text-align: center;
        padding: 2rem;
        color: #a5b4fc;
        background: rgba(0, 0, 0, 0.4);
        border-radius: 1rem;
      }
      
      .game-footer p {
        margin: 0.5rem 0;
      }
      
      /* Адаптивность */
      @media (max-width: 768px) {
        .game-header h1 {
          font-size: 2rem;
        }
        
        .controls-panel {
          flex-direction: column;
          align-items: stretch;
        }
        
        .control-group {
          justify-content: space-between;
        }
        
        .game-ui {
          grid-template-columns: 1fr;
        }
        
        .structural-demo {
          grid-template-columns: 1fr;
        }
        
        .directives-grid {
          grid-template-columns: 1fr;
        }
      }
    `]
  })
  export class AppComponent {
    // Данные для демонстрации
    currentTime = 60;
    currentScore = 0;
    collisionCount = 0;
    lastCollision = '';
    
    difficulty: 'easy' | 'medium' | 'hard' = 'medium';
    playerLives = 3;
    showBonusLevel = false;
    platformCount = 4;
    enemyCount = 3;
    
    allSpritesPlaying = false;
    
    // URL спрайт-листа (используем placeholder)
    spriteUrl = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjU2IiBoZWlnaHQ9IjI1NiIgdmlld0JveD0iMCAwIDI1NiAyNTYiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyNTYiIGhlaWdodD0iMjU2IiBmaWxsPSIjMUUyRDM5Ii8+CjxwYXRoIGQ9Ik0xMjggMzJMMTYwIDY0SDEyOEw5NiA2NEg2NEw5NiAzMkgxMjhaIiBmaWxsPSIjNEY0NkU1Ii8+CjxwYXRoIGQ9Ik0xMjggMjI0TDE2MCAxOTJIMTI4TDk2IDE5Mkg2NEw5NiAyMjRIMTI4WiIgZmlsbD0iIzRGNDZFNSIvPgo8cGF0aCBkPSJNMzIgMTI4TDY0IDk2VjEyOEgzMloiIGZpbGw9IiNGNTlFMEIiLz4KPHBhdGggZD0iTTIyNCAxMjhMMTkyIDk2VjEyOEgyMjRaIiBmaWxsPSIjRjU5RTBCIi8+CjxyZWN0IHg9Ijk2IiB5PSI5NiIgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiBmaWxsPSIjMTBCODgxIi8+CjxyZWN0IHg9IjMyIiB5PSIxNjAiIHdpZHRoPSI2NCIgaGVpZ2h0PSI2NCIgZmlsbD0iI0VGNDQ0NCIvPgo8cmVjdCB4PSIxNjAiIHk9IjE2MCIgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiBmaWxsPSIjRjU5RTBCIi8+Cjwvc3ZnPgo=';
    
    // Ссылки на директивы (для доступа из шаблона)
    private timerDirectives: GameTimerDirective[] = [];
    private scoreDirectives: GameScoreDirective[] = [];
    private spriteDirectives: SpriteAnimationDirective[] = [];
    private collisionDirectives: GameCollisionDirective[] = [];
    
    // Обработчики событий
    onTimeUpdate(time: number) {
      this.currentTime = time;
    }
    
    onTimeEnd() {
      console.log('Время вышло!');
    }
    
    onScoreChange(score: number) {
      this.currentScore = score;
    }
    
    onCollisionStart(event: CollisionEvent) {
      this.collisionCount++;
      this.lastCollision = `Объект ${this.getObjectName(event.source)} столкнулся с ${this.getObjectName(event.target)}`;
      console.log('Коллизия началась:', this.lastCollision);
    }
    
    onCollisionEnd(event: CollisionEvent) {
      console.log('Коллизия закончилась:', this.getObjectName(event.source), 'и', this.getObjectName(event.target));
    }
    
    // Вспомогательные методы
    getObjectName(directive: GameCollisionDirective): string {
      const element = (directive as any).el.nativeElement;
      return element.textContent || 'Неизвестный объект';
    }
    
    getTimerDirective(): GameTimerDirective | null {
      return this.timerDirectives[0] || null;
    }
    
    getScoreDirective(): GameScoreDirective | null {
      return this.scoreDirectives[0] || null;
    }
    
    toggleAllSprites() {
      this.allSpritesPlaying = !this.allSpritesPlaying;
      
      if (this.allSpritesPlaying) {
        this.spriteDirectives.forEach(d => d.startAnimation());
      } else {
        this.spriteDirectives.forEach(d => d.stopAnimation());
      }
    }
    
    resetAllSprites() {
      this.spriteDirectives.forEach(d => d.resetAnimation());
    }
    
    resetGame() {
      this.getTimerDirective()?.resetTimer();
      this.getScoreDirective()?.resetScore();
      this.resetAllSprites();
      
      this.currentScore = 0;
      this.collisionCount = 0;
      this.lastCollision = '';
      this.playerLives = 3;
      this.showBonusLevel = false;
      
      console.log('Игра сброшена!');
    }
    
    // Обновление количества врагов в зависимости от сложности
    get enemyCount(): number {
      switch(this.difficulty) {
        case 'easy': return 2;
        case 'medium': return 3;
        case 'hard': return 5;
        default: return 3;
      }
    }
    
    set enemyCount(value: number) {
      // Read-only в данном контексте
    }
  }