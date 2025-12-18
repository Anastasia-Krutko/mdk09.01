import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// Типы для настроек
interface Settings {
  general: {
    language: string;
    timezone: string;
    dateFormat: string;
    autoSave: boolean;
    animations: boolean;
  };
  theme: {
    mode: 'light' | 'dark' | 'auto';
    primaryColor: string;
    fontSize: number;
    borderRadius: number;
    compactMode: boolean;
  };
  notifications: {
    emailNotifications: boolean;
    pushNotifications: boolean;
    soundEnabled: boolean;
    marketingEmails: boolean;
    notificationFrequency: 'immediate' | 'daily' | 'weekly';
  };
  security: {
    twoFactorAuth: boolean;
    autoLogout: number;
    showLastLogin: boolean;
    passwordChangeReminder: number;
    privacyMode: boolean;
  };
}

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css']
})
export class SettingsComponent implements OnInit {
  // Сигналы для состояния
  activeSection = signal<'general' | 'theme' | 'notifications' | 'security'>('general');
  isSaving = signal(false);
  showSuccessMessage = signal(false);
  
  // Сигнал для настроек с начальными значениями
  settings = signal<Settings>({
    general: {
      language: 'ru',
      timezone: 'Europe/Moscow',
      dateFormat: 'DD.MM.YYYY',
      autoSave: true,
      animations: true
    },
    theme: {
      mode: 'light',
      primaryColor: '#667eea',
      fontSize: 16,
      borderRadius: 8,
      compactMode: false
    },
    notifications: {
      emailNotifications: true,
      pushNotifications: true,
      soundEnabled: true,
      marketingEmails: false,
      notificationFrequency: 'immediate'
    },
    security: {
      twoFactorAuth: false,
      autoLogout: 30,
      showLastLogin: true,
      passwordChangeReminder: 90,
      privacyMode: false
    }
  });

  // Сохраненные настройки по умолчанию для сброса
  private defaultSettings: Settings;

  // Вычисляемые значения для предпросмотра
  previewTheme = computed(() => {
    const theme = this.settings().theme;
    return {
      '--primary-color': theme.primaryColor,
      '--font-size': `${theme.fontSize}px`,
      '--border-radius': `${theme.borderRadius}px`,
      '--compact-mode': theme.compactMode ? '0.9' : '1'
    };
  });

  // Статус изменений
  hasChanges = signal(false);
  originalSettings: Settings;

  constructor() {
    // Сохраняем настройки по умолчанию
    this.defaultSettings = JSON.parse(JSON.stringify(this.settings()));
    this.originalSettings = JSON.parse(JSON.stringify(this.settings()));
  }

  ngOnInit() {
    // Загрузка сохраненных настроек из localStorage
    this.loadSettings();
  }

  // Переключение между разделами
  setActiveSection(section: 'general' | 'theme' | 'notifications' | 'security') {
    this.activeSection.set(section);
  }

  // Обработчик изменения настроек
  onSettingChange() {
    this.hasChanges.set(
      JSON.stringify(this.settings()) !== JSON.stringify(this.originalSettings)
    );
  }

  // Сохранение настроек
  saveSettings() {
    this.isSaving.set(true);
    
    // Имитация асинхронного сохранения
    setTimeout(() => {
      localStorage.setItem('app-settings', JSON.stringify(this.settings()));
      this.originalSettings = JSON.parse(JSON.stringify(this.settings()));
      this.hasChanges.set(false);
      this.isSaving.set(false);
      this.showSuccessMessage.set(true);
      
      // Скрыть сообщение об успехе через 3 секунды
      setTimeout(() => {
        this.showSuccessMessage.set(false);
      }, 3000);
    }, 800);
  }

  // Сброс настроек к значениям по умолчанию
  resetSettings() {
    if (confirm('Вы уверены, что хотите сбросить все настройки к значениям по умолчанию?')) {
      this.settings.set(JSON.parse(JSON.stringify(this.defaultSettings)));
      this.onSettingChange();
    }
  }

  // Отмена изменений
  cancelChanges() {
    this.settings.set(JSON.parse(JSON.stringify(this.originalSettings)));
    this.hasChanges.set(false);
  }

  // Загрузка настроек из localStorage
  private loadSettings() {
    const savedSettings = localStorage.getItem('app-settings');
    if (savedSettings) {
      try {
        const parsedSettings = JSON.parse(savedSettings);
        this.settings.set(parsedSettings);
        this.originalSettings = JSON.parse(JSON.stringify(parsedSettings));
      } catch (error) {
        console.error('Ошибка загрузки настроек:', error);
      }
    }
  }

  // Получение текущих настроек для отображения
  get currentSettings() {
    return this.settings();
  }

  // Методы для удобного доступа к разделам
  get generalSettings() {
    return this.settings().general;
  }

  get themeSettings() {
    return this.settings().theme;
  }

  get notificationSettings() {
    return this.settings().notifications;
  }

  get securitySettings() {
    return this.settings().security;
  }
}