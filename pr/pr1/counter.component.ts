import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { trigger, state, style, animate, transition } from '@angular/animations';
import { FormControl, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-counter',
  templateUrl: './counter.component.html',
  styleUrls: ['./counter.component.css'],
  animations: [
    // Анимация для изменения значения счетчика
    trigger('valueChange', [
      state('normal', style({
        transform: 'scale(1)',
        color: '#333'
      })),
      state('increased', style({
        transform: 'scale(1.2)',
        color: '#4CAF50'
      })),
      state('decreased', style({
        transform: 'scale(1.2)',
        color: '#F44336'
      })),
      transition('normal => increased', [
        animate('200ms ease-in')
      ]),
      transition('normal => decreased', [
        animate('200ms ease-in')
      ]),
      transition('increased => normal', [
        animate('200ms ease-out')
      ]),
      transition('decreased => normal', [
        animate('200ms ease-out')
      ])
    ])
  ]
})
export class CounterComponent implements OnInit, OnDestroy {
  // Входные параметры компонента
  @Input() initialValue: number = 0; // Начальное значение счетчика
  @Input() minValue: number = -10;   // Минимальное значение
  @Input() maxValue: number = 10;    // Максимальное значение
  @Input() step: number = 1;         // Шаг изменения
  
  // Выходное событие для изменения значения
  @Output() valueChange = new EventEmitter<number>();
  
  // Текущее значение счетчика
  private _value: number = 0;
  
  // Состояние для анимации
  animationState: string = 'normal';
  
  // Форма для ввода значения
  inputControl: FormControl;
  
  // Подписка на изменения в поле ввода
  private inputSubscription!: Subscription;
  
  constructor() {
    // Инициализация формы с валидаторами
    this.inputControl = new FormControl('', [
      Validators.required,
      Validators.pattern(/^-?\d+$/),
      (control) => this.rangeValidator(control)
    ]);
  }
  
  ngOnInit(): void {
    // Установка начального значения
    this._value = Math.max(this.minValue, Math.min(this.maxValue, this.initialValue));
    this.inputControl.setValue(this._value.toString());
    
    // Подписка на изменения в поле ввода
    this.inputSubscription = this.inputControl.valueChanges.subscribe(value => {
      if (this.inputControl.valid && value !== '') {
        const newValue = parseInt(value, 10);
        if (!isNaN(newValue) && newValue !== this._value) {
          this.setValue(newValue);
        }
      }
    });
  }
  
  ngOnDestroy(): void {
    // Отписка от подписки при уничтожении компонента
    if (this.inputSubscription) {
      this.inputSubscription.unsubscribe();
    }
  }
  
  // Геттер для текущего значения
  get value(): number {
    return this._value;
  }
  
  // Увеличение значения счетчика
  increment(): void {
    const newValue = this._value + this.step;
    if (newValue <= this.maxValue) {
      this.setValue(newValue);
      this.triggerAnimation('increased');
    } else {
      this.triggerLimitAnimation();
    }
  }
  
  // Уменьшение значения счетчика
  decrement(): void {
    const newValue = this._value - this.step;
    if (newValue >= this.minValue) {
      this.setValue(newValue);
      this.triggerAnimation('decreased');
    } else {
      this.triggerLimitAnimation();
    }
  }
  
  // Установка значения счетчика
  setValue(newValue: number): void {
    // Проверка границ
    const clampedValue = Math.max(this.minValue, Math.min(this.maxValue, newValue));
    
    if (clampedValue !== this._value) {
      this._value = clampedValue;
      this.inputControl.setValue(this._value.toString(), { emitEvent: false });
      this.valueChange.emit(this._value);
    }
  }
  
  // Обработка ввода с клавиатуры
  onInputKeyPress(event: KeyboardEvent): void {
    // Разрешаем только цифры, минус и управляющие клавиши
    const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter', 'Escape'];
    
    if (allowedKeys.includes(event.key)) {
      return;
    }
    
    // Проверяем, является ли введенный символ цифрой или минусом
    if (!/[\d-]/.test(event.key)) {
      event.preventDefault();
    }
  }
  
  // Валидатор для проверки диапазона
  private rangeValidator(control: FormControl): { [key: string]: any } | null {
    const value = parseInt(control.value, 10);
    
    if (isNaN(value)) {
      return null; // Паттерн уже проверит это
    }
    
    if (value < this.minValue || value > this.maxValue) {
      return { range: { min: this.minValue, max: this.maxValue, actual: value } };
    }
    
    return null;
  }
  
  // Активация анимации
  private triggerAnimation(state: string): void {
    this.animationState = state;
    
    // Возврат к нормальному состоянию после анимации
    setTimeout(() => {
      this.animationState = 'normal';
    }, 300);
  }
  
  // Анимация при достижении предела
  private triggerLimitAnimation(): void {
    const originalState = this.animationState;
    this.animationState = 'normal';
    
    // Мигание при достижении предела
    setTimeout(() => {
      this.animationState = originalState;
      setTimeout(() => {
        this.animationState = 'normal';
      }, 150);
    }, 10);
  }
  
  // Получение сообщения об ошибке валидации
  getErrorMessage(): string {
    if (this.inputControl.hasError('required')) {
      return 'Значение обязательно для заполнения';
    }
    
    if (this.inputControl.hasError('pattern')) {
      return 'Введите целое число';
    }
    
    if (this.inputControl.hasError('range')) {
      const error = this.inputControl.getError('range');
      return `Значение должно быть между ${error.min} и ${error.max}`;
    }
    
    return '';
  }
}