import { Component, OnInit, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

interface Habit {
  id: string;
  name: string;
  description: string;
  target: number; // Цель в днях
  completed: number; // Выполнено дней
  streak: number; // Текущая серия
  reminderTime?: string;
  color: string;
  createdAt: Date;
}

@Component({
  selector: 'app-habit-tracker',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './habit-tracker.component.html',
  styleUrls: ['./habit-tracker.component.css']
})
export class HabitTrackerComponent implements OnInit {
  // Сигналы для состояния
  habits = signal<Habit[]>([
    { 
      id: '1', 
      name: 'Утренняя зарядка', 
      description: '15 минут упражнений', 
      target: 30, 
      completed: 15, 
      streak: 5,
      reminderTime: '08:00',
      color: '#4CAF50',
      createdAt: new Date()
    },
    { 
      id: '2', 
      name: 'Чтение книги', 
      description: '30 минут чтения', 
      target: 21, 
      completed: 8, 
      streak: 3,
      color: '#2196F3',
      createdAt: new Date()
    },
    { 
      id: '3', 
      name: 'Пить воду', 
      description: '2 литра воды в день', 
      target: 30, 
      completed: 20, 
      streak: 12,
      reminderTime: '12:00',
      color: '#FF9800',
      createdAt: new Date()
    }
  ]);

  // Сигналы для управления
  newHabitName = signal('');
  newHabitDesc = signal('');
  newHabitTarget = signal(21);
  showAddForm = signal(false);
  
  // Вычисляемые значения
  totalHabits = computed(() => this.habits().length);
  totalCompleted = computed(() => 
    this.habits().reduce((sum, habit) => sum + habit.completed, 0)
  );
  
  averageProgress = computed(() => {
    const habits = this.habits();
    if (habits.length === 0) return 0;
    const totalProgress = habits.reduce((sum, habit) => 
      sum + (habit.completed / habit.target) * 100, 0
    );
    return Math.round(totalProgress / habits.length);
  });
  
  // Эффект для напоминаний
  private reminderEffect = effect(() => {
    const habitsWithReminders = this.habits().filter(h => h.reminderTime);
    habitsWithReminders.forEach(habit => this.checkReminder(habit));
  });

  // Эффект для обновления графика
  private chartEffect = effect(() => {
    this.updateChart();
  });

  private chart?: Chart;

  ngOnInit() {
    // Загрузка привычек из localStorage
    this.loadFromLocalStorage();
    
    // Инициализация графика
    setTimeout(() => this.initChart(), 100);
  }

  // Добавление новой привычки
  addHabit() {
    if (!this.newHabitName().trim()) return;

    const newHabit: Habit = {
      id: Date.now().toString(),
      name: this.newHabitName(),
      description: this.newHabitDesc(),
      target: this.newHabitTarget(),
      completed: 0,
      streak: 0,
      color: this.getRandomColor(),
      createdAt: new Date()
    };

    this.habits.update(habits => [...habits, newHabit]);
    
    // Сброс формы
    this.newHabitName.set('');
    this.newHabitDesc.set('');
    this.newHabitTarget.set(21);
    this.showAddForm.set(false);
    
    this.saveToLocalStorage();
  }

  // Отметка привычки как выполненной сегодня
  completeHabit(habit: Habit) {
    this.habits.update(habits =>
      habits.map(h => 
        h.id === habit.id 
          ? { 
              ...h, 
              completed: h.completed + 1,
              streak: h.streak + 1
            } 
          : h
      )
    );
    this.saveToLocalStorage();
    
    // Показать уведомление
    this.showNotification(`${habit.name} выполнена! Серия: ${habit.streak + 1} дней`);
  }

  // Сброс прогресса привычки
  resetHabit(habit: Habit) {
    if (confirm(`Сбросить прогресс для "${habit.name}"?`)) {
      this.habits.update(habits =>
        habits.map(h => 
          h.id === habit.id 
            ? { ...h, completed: 0, streak: 0 }
            : h
        )
      );
      this.saveToLocalStorage();
    }
  }

  // Удаление привычки
  deleteHabit(id: string) {
    if (confirm('Удалить эту привычку?')) {
      this.habits.update(habits => habits.filter(h => h.id !== id));
      this.saveToLocalStorage();
    }
  }

  // Прогресс в процентах
  getProgressPercent(habit: Habit): number {
    return Math.round((habit.completed / habit.target) * 100);
  }

  // Цвет прогресса
  getProgressColor(percent: number): string {
    if (percent >= 80) return '#4CAF50';
    if (percent >= 50) return '#FF9800';
    return '#F44336';
  }

  // Случайный цвет для новой привычки
  private getRandomColor(): string {
    const colors = [
      '#4CAF50', '#2196F3', '#FF9800', 
      '#9C27B0', '#009688', '#FF5722',
      '#673AB7', '#3F51B5', '#00BCD4'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  // Проверка напоминаний
  private checkReminder(habit: Habit) {
    if (!habit.reminderTime) return;
    
    const now = new Date();
    const [hours, minutes] = habit.reminderTime.split(':').map(Number);
    const reminderTime = new Date();
    reminderTime.setHours(hours, minutes, 0, 0);
    
    // Разница в минутах
    const diffMinutes = (reminderTime.getTime() - now.getTime()) / (1000 * 60);
    
    // Напоминание за 5 минут до времени
    if (diffMinutes > 0 && diffMinutes <= 5) {
      this.showNotification(`Напоминание: ${habit.name} в ${habit.reminderTime}`);
    }
  }

  // Показать уведомление
  private showNotification(message: string) {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Трекер привычек', { body: message });
    } else {
      alert(message);
    }
  }

  // Инициализация графика
  private initChart() {
    const canvas = document.getElementById('progressChart') as HTMLCanvasElement;
    if (!canvas) return;

    if (this.chart) {
      this.chart.destroy();
    }

    const habits = this.habits();
    this.chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: habits.map(h => h.name),
        datasets: [{
          label: 'Выполнено дней',
          data: habits.map(h => h.completed),
          backgroundColor: habits.map(h => h.color),
          borderColor: habits.map(h => this.darkenColor(h.color, 20)),
          borderWidth: 1
        }, {
          label: 'Цель',
          data: habits.map(h => h.target),
          backgroundColor: 'rgba(0,0,0,0.1)',
          borderColor: 'rgba(0,0,0,0.3)',
          borderWidth: 1,
          type: 'line',
          fill: false
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Дни'
            }
          }
        }
      }
    });
  }

  // Обновление графика
  private updateChart() {
    if (this.chart) {
      const habits = this.habits();
      this.chart.data.labels = habits.map(h => h.name);
      this.chart.data.datasets[0].data = habits.map(h => h.completed);
      this.chart.data.datasets[1].data = habits.map(h => h.target);
      this.chart.data.datasets[0].backgroundColor = habits.map(h => h.color);
      this.chart.update();
    }
  }

  // Затемнение цвета для границ
  private darkenColor(color: string, percent: number): string {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) - amt;
    const G = (num >> 8 & 0x00FF) - amt;
    const B = (num & 0x0000FF) - amt;
    return `#${(
      0x1000000 +
      (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
      (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
      (B < 255 ? B < 1 ? 0 : B : 255)
    )
      .toString(16)
      .slice(1)}`;
  }

  // Сохранение в localStorage
  private saveToLocalStorage() {
    localStorage.setItem('habits', JSON.stringify(this.habits()));
  }

  // Загрузка из localStorage
  private loadFromLocalStorage() {
    const saved = localStorage.getItem('habits');
    if (saved) {
      try {
        const habits = JSON.parse(saved);
        // Восстанавливаем даты
        const restoredHabits = habits.map((h: any) => ({
          ...h,
          createdAt: new Date(h.createdAt)
        }));
        this.habits.set(restoredHabits);
      } catch (error) {
        console.error('Ошибка загрузки привычек:', error);
      }
    }
  }

  // Запросить разрешение на уведомления
  requestNotificationPermission() {
    if ('Notification' in window) {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          this.showNotification('Уведомления включены!');
        }
      });
    }
  }

  // Экспорт данных
  exportData() {
    const data = {
      habits: this.habits(),
      exportedAt: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `habits_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Импорт данных
  importData(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (data.habits && Array.isArray(data.habits)) {
          if (confirm('Заменить текущие привычки импортированными?')) {
            this.habits.set(data.habits);
            this.saveToLocalStorage();
            this.showNotification('Данные успешно импортированы!');
          }
        }
      } catch (error) {
        alert('Ошибка при импорте файла');
        console.error(error);
      }
    };
    reader.readAsText(file);
    
    // Сброс input
    input.value = '';
  }

  // Сброс всех данных
  resetAllData() {
    if (confirm('Очистить все данные? Это действие нельзя отменить.')) {
      this.habits.set([]);
      localStorage.removeItem('habits');
    }
  }
}