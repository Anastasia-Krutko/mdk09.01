import { 
    Component, 
    OnInit, 
    OnDestroy,
    Injectable,
    signal,
    computed,
    effect,
    inject 
  } from '@angular/core';
  import { 
    CommonModule 
  } from '@angular/common';
  import { 
    FormsModule 
  } from '@angular/forms';
  import { 
    BehaviorSubject, 
    Observable, 
    of, 
    throwError, 
    interval, 
    Subscription, 
    map, 
    catchError, 
    tap, 
    switchMap,
    delay,
    combineLatest,
    startWith
  } from 'rxjs';
  
  // ============ МОДЕЛИ ДАННЫХ ============
  
  interface IoTDevice {
    id: string;
    name: string;
    type: 'sensor' | 'actuator' | 'gateway';
    status: 'online' | 'offline' | 'error';
    location: string;
    lastSeen: Date;
    battery?: number;
    firmware: string;
  }
  
  interface SensorData {
    deviceId: string;
    timestamp: Date;
    temperature?: number;
    humidity?: number;
    pressure?: number;
    light?: number;
    motion?: boolean;
  }
  
  interface DeviceCommand {
    deviceId: string;
    command: 'turnOn' | 'turnOff' | 'restart' | 'update';
    payload?: any;
  }
  
  interface AnalyticsData {
    deviceId: string;
    period: 'hour' | 'day' | 'week' | 'month';
    avgTemperature?: number;
    avgHumidity?: number;
    maxTemperature?: number;
    minTemperature?: number;
    dataPoints: number;
  }
  
  interface AutomationRule {
    id: string;
    name: string;
    condition: string;
    action: string;
    enabled: boolean;
    lastTriggered?: Date;
  }
  
  // ============ СЕРВИСЫ ============
  
  // 1. Сервис для сбора данных с устройства
  @Injectable({ providedIn: 'root' })
  export class DataCollectionService {
    private devices = signal<IoTDevice[]>([
      { 
        id: 'sensor-001', 
        name: 'Температурный датчик', 
        type: 'sensor', 
        status: 'online', 
        location: 'Гостиная',
        lastSeen: new Date(),
        battery: 85,
        firmware: '2.1.4'
      },
      { 
        id: 'sensor-002', 
        name: 'Датчик влажности', 
        type: 'sensor', 
        status: 'online', 
        location: 'Кухня',
        lastSeen: new Date(),
        battery: 72,
        firmware: '1.9.2'
      },
      { 
        id: 'actuator-001', 
        name: 'Умный свет', 
        type: 'actuator', 
        status: 'offline', 
        location: 'Спальня',
        lastSeen: new Date(Date.now() - 3600000),
        firmware: '3.0.1'
      }
    ]);
  
    private sensorData = signal<SensorData[]>([]);
    private isCollecting = signal(false);
    private dataSubscription?: Subscription;
  
    // Сигналы для состояния
    readonly devicesSignal = this.devices.asReadonly();
    readonly dataSignal = this.sensorData.asReadonly();
    readonly isCollectingSignal = this.isCollecting.asReadonly();
  
    // Вычисляемые значения
    readonly onlineDevices = computed(() => 
      this.devices().filter(d => d.status === 'online').length
    );
  
    readonly totalDevices = computed(() => this.devices().length);
  
    readonly latestData = computed(() => {
      const data = this.sensorData();
      if (data.length === 0) return null;
      return data[data.length - 1];
    });
  
    constructor() {
      // Инициализируем некоторые данные
      this.generateInitialData();
      
      // Эффект для обновления статуса устройств
      effect(() => {
        const data = this.sensorData();
        if (data.length > 0) {
          this.updateDeviceStatus(data[data.length - 1].deviceId);
        }
      });
    }
  
    // Начать сбор данных
    startDataCollection(intervalMs: number = 5000): void {
      if (this.isCollecting()) {
        console.warn('Сбор данных уже запущен');
        return;
      }
  
      this.isCollecting.set(true);
      
      this.dataSubscription = interval(intervalMs).pipe(
        tap(() => {
          // Имитация сбора данных с устройств
          this.collectDataFromDevices();
        }),
        catchError(error => {
          console.error('Ошибка при сборе данных:', error);
          this.isCollecting.set(false);
          return throwError(() => error);
        })
      ).subscribe();
    }
  
    // Остановить сбор данных
    stopDataCollection(): void {
      this.isCollecting.set(false);
      if (this.dataSubscription) {
        this.dataSubscription.unsubscribe();
        this.dataSubscription = undefined;
      }
    }
  
    // Собрать данные с конкретного устройства
    collectDataFromDevice(deviceId: string): Observable<SensorData> {
      const device = this.devices().find(d => d.id === deviceId);
      
      if (!device) {
        return throwError(() => new Error(`Устройство ${deviceId} не найдено`));
      }
  
      if (device.status === 'offline') {
        return throwError(() => new Error(`Устройство ${deviceId} оффлайн`));
      }
  
      // Имитация сбора данных
      const data: SensorData = {
        deviceId,
        timestamp: new Date(),
        temperature: this.generateRandomValue(18, 25),
        humidity: this.generateRandomValue(40, 60),
        pressure: this.generateRandomValue(980, 1020),
        light: this.generateRandomValue(0, 1000)
      };
  
      return of(data).pipe(
        delay(this.generateRandomValue(100, 500)), // Имитация задержки сети
        tap(newData => {
          this.sensorData.update(current => [...current, newData]);
          
          // Обновляем статус устройства
          this.updateDeviceStatus(deviceId);
        })
      );
    }
  
    // Получить историю данных
    getDataHistory(deviceId: string, limit: number = 50): Observable<SensorData[]> {
      return of(
        this.sensorData()
          .filter(d => d.deviceId === deviceId)
          .slice(-limit)
      ).pipe(
        delay(300) // Имитация задержки
      );
    }
  
    // Добавить новое устройство
    addDevice(device: Omit<IoTDevice, 'id' | 'lastSeen'>): Observable<IoTDevice> {
      const newDevice: IoTDevice = {
        ...device,
        id: `device-${Date.now()}`,
        lastSeen: new Date()
      };
  
      return of(newDevice).pipe(
        tap(() => {
          this.devices.update(current => [...current, newDevice]);
        })
      );
    }
  
    private collectDataFromDevices(): void {
      this.devices()
        .filter(device => device.status === 'online')
        .forEach(device => {
          this.collectDataFromDevice(device.id).subscribe({
            error: (err) => console.error(`Ошибка сбора с ${device.id}:`, err.message)
          });
        });
    }
  
    private updateDeviceStatus(deviceId: string): void {
      this.devices.update(devices =>
        devices.map(device =>
          device.id === deviceId
            ? { ...device, lastSeen: new Date() }
            : device
        )
      );
    }
  
    private generateInitialData(): void {
      const now = new Date();
      
      for (let i = 0; i < 20; i++) {
        const deviceId = i % 2 === 0 ? 'sensor-001' : 'sensor-002';
        const timestamp = new Date(now.getTime() - i * 60000); // Каждую минуту
        
        this.sensorData.update(current => [...current, {
          deviceId,
          timestamp,
          temperature: this.generateRandomValue(18, 25),
          humidity: this.generateRandomValue(40, 60)
        }]);
      }
    }
  
    private generateRandomValue(min: number, max: number): number {
      return Math.random() * (max - min) + min;
    }
  }
  
  // 2. Сервис для управления устройствами
  @Injectable({ providedIn: 'root' })
  export class DeviceManagementService {
    private commandHistory = signal<DeviceCommand[]>([]);
    private pendingCommands = signal<Set<string>>(new Set());
    private isLoading = signal<{ [deviceId: string]: boolean }>({});
    
    // RxJS Subjects для событий
    private deviceStatusChanged = new BehaviorSubject<{ deviceId: string; status: string } | null>(null);
    private commandExecuted = new BehaviorSubject<DeviceCommand | null>(null);
  
    readonly commandHistorySignal = this.commandHistory.asReadonly();
    readonly pendingCommandsSignal = this.pendingCommands.asReadonly();
    readonly isLoadingSignal = this.isLoading.asReadonly();
  
    readonly deviceStatusChanged$ = this.deviceStatusChanged.asObservable();
    readonly commandExecuted$ = this.commandExecuted.asObservable();
  
    constructor(
      private dataService: DataCollectionService
    ) {}
  
    // Отправить команду устройству
    sendCommand(command: DeviceCommand): Observable<boolean> {
      const device = this.dataService.devicesSignal().find(d => d.id === command.deviceId);
      
      if (!device) {
        return throwError(() => new Error(`Устройство ${command.deviceId} не найдено`));
      }
  
      if (device.status === 'offline') {
        return throwError(() => new Error(`Устройство ${command.deviceId} оффлайн`));
      }
  
      // Помечаем как загружающееся
      this.isLoading.update(current => ({
        ...current,
        [command.deviceId]: true
      }));
  
      // Добавляем в ожидающие
      this.pendingCommands.update(current => {
        const newSet = new Set(current);
        newSet.add(command.deviceId);
        return newSet;
      });
  
      return of(true).pipe(
        delay(this.generateRandomValue(500, 2000)), // Имитация задержки выполнения
        tap(() => {
          // Обновляем историю команд
          this.commandHistory.update(current => [...current, command]);
          
          // Обновляем статус устройства
          this.updateDeviceStatus(command);
          
          // Эмитируем событие
          this.commandExecuted.next(command);
        }),
        catchError(error => {
          console.error('Ошибка выполнения команды:', error);
          return throwError(() => error);
        }),
        finalize(() => {
          // Убираем из загрузки и ожидания
          this.isLoading.update(current => {
            const newState = { ...current };
            delete newState[command.deviceId];
            return newState;
          });
  
          this.pendingCommands.update(current => {
            const newSet = new Set(current);
            newSet.delete(command.deviceId);
            return newSet;
          });
        })
      );
    }
  
    // Перезагрузить устройство
    restartDevice(deviceId: string): Observable<boolean> {
      return this.sendCommand({
        deviceId,
        command: 'restart',
        payload: { force: true }
      });
    }
  
    // Обновить прошивку
    updateFirmware(deviceId: string, version: string): Observable<boolean> {
      return this.sendCommand({
        deviceId,
        command: 'update',
        payload: { firmware: version }
      }).pipe(
        switchMap(() => {
          // Имитация процесса обновления
          return interval(1000).pipe(
            take(5), // 5 секунд на обновление
            map(progress => {
              if (progress === 4) {
                // Обновляем версию прошивки в данных устройства
                // В реальном приложении это делалось бы через API
                console.log(`Устройство ${deviceId} обновлено до версии ${version}`);
              }
              return progress < 4;
            })
          );
        })
      );
    }
  
    // Получить статистику команд
    getCommandStats(): Observable<{ total: number; byDevice: { [deviceId: string]: number } }> {
      const history = this.commandHistory();
      const byDevice: { [deviceId: string]: number } = {};
  
      history.forEach(cmd => {
        byDevice[cmd.deviceId] = (byDevice[cmd.deviceId] || 0) + 1;
      });
  
      return of({
        total: history.length,
        byDevice
      });
    }
  
    private updateDeviceStatus(command: DeviceCommand): void {
      let newStatus = 'online';
      
      switch (command.command) {
        case 'turnOff':
          newStatus = 'offline';
          break;
        case 'restart':
          newStatus = 'online';
          break;
      }
  
      this.deviceStatusChanged.next({
        deviceId: command.deviceId,
        status: newStatus
      });
    }
  
    private generateRandomValue(min: number, max: number): number {
      return Math.random() * (max - min) + min;
    }
  }
  
  // Вспомогательная функция для RxJS
  function finalize<T>(callback: () => void) {
    return function(source: Observable<T>): Observable<T> {
      return new Observable(subscriber => {
        const subscription = source.subscribe({
          next: value => subscriber.next(value),
          error: err => {
            callback();
            subscriber.error(err);
          },
          complete: () => {
            callback();
            subscriber.complete();
          }
        });
  
        return () => subscription.unsubscribe();
      });
    };
  }
  
  function take<T>(count: number) {
    return function(source: Observable<T>): Observable<T> {
      return new Observable(subscriber => {
        let taken = 0;
        
        const subscription = source.subscribe({
          next: value => {
            if (taken++ < count) {
              subscriber.next(value);
              if (taken === count) {
                subscriber.complete();
              }
            }
          },
          error: err => subscriber.error(err),
          complete: () => subscriber.complete()
        });
  
        return () => subscription.unsubscribe();
      });
    };
  }
  
  // 3. Сервис для аналитики данных
  @Injectable({ providedIn: 'root' })
  export class DataAnalyticsService {
    private analyticsCache = new Map<string, AnalyticsData>();
    private isLoading = signal<{ [key: string]: boolean }>({});
  
    readonly isLoadingSignal = this.isLoading.asReadonly();
  
    constructor(
      private dataService: DataCollectionService
    ) {}
  
    // Получить аналитику для устройства
    getDeviceAnalytics(deviceId: string, period: 'hour' | 'day' | 'week' | 'month'): Observable<AnalyticsData> {
      const cacheKey = `${deviceId}-${period}`;
      
      // Проверка кэша
      const cached = this.analyticsCache.get(cacheKey);
      if (cached) {
        return of(cached);
      }
  
      // Помечаем как загружающееся
      this.isLoading.update(current => ({
        ...current,
        [cacheKey]: true
      }));
  
      return this.dataService.getDataHistory(deviceId).pipe(
        delay(800), // Имитация сложных вычислений
        map(data => this.calculateAnalytics(data, period, deviceId)),
        tap(analytics => {
          // Кэшируем результат
          this.analyticsCache.set(cacheKey, analytics);
        }),
        catchError(error => {
          console.error('Ошибка аналитики:', error);
          return throwError(() => error);
        }),
        finalize(() => {
          // Убираем из загрузки
          this.isLoading.update(current => {
            const newState = { ...current };
            delete newState[cacheKey];
            return newState;
          });
        })
      );
    }
  
    // Получить сравнительную аналитику
    getComparativeAnalytics(deviceIds: string[], period: 'hour' | 'day' | 'week' | 'month'): Observable<AnalyticsData[]> {
      const requests = deviceIds.map(deviceId => 
        this.getDeviceAnalytics(deviceId, period)
      );
  
      return combineLatest(requests).pipe(
        startWith([]) // Начальное значение
      );
    }
  
    // Создать отчет
    generateReport(deviceIds: string[], period: 'hour' | 'day' | 'week' | 'month'): Observable<string> {
      return this.getComparativeAnalytics(deviceIds, period).pipe(
        map(analyticsList => {
          let report = `Отчет по аналитике за ${this.getPeriodName(period)}\n\n`;
          
          analyticsList.forEach(analytics => {
            report += `Устройство: ${analytics.deviceId}\n`;
            if (analytics.avgTemperature) {
              report += `Средняя температура: ${analytics.avgTemperature.toFixed(1)}°C\n`;
            }
            if (analytics.avgHumidity) {
              report += `Средняя влажность: ${analytics.avgHumidity.toFixed(1)}%\n`;
            }
            if (analytics.dataPoints) {
              report += `Количество точек данных: ${analytics.dataPoints}\n`;
            }
            report += '---\n';
          });
  
          return report;
        })
      );
    }
  
    private calculateAnalytics(data: SensorData[], period: string, deviceId: string): AnalyticsData {
      if (data.length === 0) {
        return {
          deviceId,
          period: period as any,
          dataPoints: 0
        };
      }
  
      const temperatures = data.filter(d => d.temperature !== undefined).map(d => d.temperature!);
      const humidities = data.filter(d => d.humidity !== undefined).map(d => d.humidity!);
  
      return {
        deviceId,
        period: period as any,
        avgTemperature: temperatures.length > 0 
          ? temperatures.reduce((a, b) => a + b, 0) / temperatures.length 
          : undefined,
        avgHumidity: humidities.length > 0 
          ? humidities.reduce((a, b) => a + b, 0) / humidities.length 
          : undefined,
        maxTemperature: temperatures.length > 0 ? Math.max(...temperatures) : undefined,
        minTemperature: temperatures.length > 0 ? Math.min(...temperatures) : undefined,
        dataPoints: data.length
      };
    }
  
    private getPeriodName(period: string): string {
      const names: { [key: string]: string } = {
        'hour': 'час',
        'day': 'день',
        'week': 'неделю',
        'month': 'месяц'
      };
      return names[period] || period;
    }
  }
  
  // 4. Сервис для автоматизации процессов
  @Injectable({ providedIn: 'root' })
  export class AutomationService {
    private rules = signal<AutomationRule[]>([
      { 
        id: 'rule-001', 
        name: 'Включить свет при движении', 
        condition: 'motion = true AND light < 100', 
        action: 'turnOn light', 
        enabled: true 
      },
      { 
        id: 'rule-002', 
        name: 'Отправить уведомление при высокой температуре', 
        condition: 'temperature > 28', 
        action: 'sendNotification "Высокая температура"', 
        enabled: true 
      },
      { 
        id: 'rule-003', 
        name: 'Выключить устройства ночью', 
        condition: 'time > 23:00 OR time < 06:00', 
        action: 'turnOff all', 
        enabled: false 
      }
    ]);
  
    private isProcessing = signal(false);
    private triggerHistory = signal<{ ruleId: string; timestamp: Date }[]>([]);
  
    // RxJS поток для триггеров
    private ruleTriggered = new BehaviorSubject<{ ruleId: string; data?: any } | null>(null);
  
    readonly rulesSignal = this.rules.asReadonly();
    readonly isProcessingSignal = this.isProcessing.asReadonly();
    readonly triggerHistorySignal = this.triggerHistory.asReadonly();
    readonly ruleTriggered$ = this.ruleTriggered.asObservable();
  
    constructor(
      private dataService: DataCollectionService,
      private deviceService: DeviceManagementService
    ) {
      // Подписываемся на новые данные
      this.dataService.dataSignal.subscribe(data => {
        if (data.length > 0 && !this.isProcessing()) {
          this.checkRules(data[data.length - 1]);
        }
      });
    }
  
    // Проверить правила на основе данных
    checkRules(data: SensorData): void {
      if (this.isProcessing()) return;
  
      this.isProcessing.set(true);
  
      // Имитация обработки
      setTimeout(() => {
        this.rules().forEach(rule => {
          if (rule.enabled && this.evaluateCondition(rule.condition, data)) {
            this.executeRule(rule, data);
          }
        });
        this.isProcessing.set(false);
      }, 100);
    }
  
    // Добавить новое правило
    addRule(rule: Omit<AutomationRule, 'id'>): Observable<AutomationRule> {
      const newRule: AutomationRule = {
        ...rule,
        id: `rule-${Date.now()}`
      };
  
      return of(newRule).pipe(
        tap(() => {
          this.rules.update(current => [...current, newRule]);
        })
      );
    }
  
    // Обновить правило
    updateRule(ruleId: string, updates: Partial<AutomationRule>): Observable<boolean> {
      const ruleIndex = this.rules().findIndex(r => r.id === ruleId);
      
      if (ruleIndex === -1) {
        return throwError(() => new Error(`Правило ${ruleId} не найдено`));
      }
  
      return of(true).pipe(
        tap(() => {
          this.rules.update(current => 
            current.map((r, i) => 
              i === ruleIndex ? { ...r, ...updates } : r
            )
          );
        })
      );
    }
  
    // Включить/выключить правило
    toggleRule(ruleId: string): Observable<boolean> {
      const rule = this.rules().find(r => r.id === ruleId);
      
      if (!rule) {
        return throwError(() => new Error(`Правило ${ruleId} не найдено`));
      }
  
      return this.updateRule(ruleId, { enabled: !rule.enabled });
    }
  
    // Получить статистику правил
    getRulesStats(): Observable<{ total: number; enabled: number; triggered: number }> {
      const total = this.rules().length;
      const enabled = this.rules().filter(r => r.enabled).length;
      const triggered = this.triggerHistory().length;
  
      return of({ total, enabled, triggered });
    }
  
    private evaluateCondition(condition: string, data: SensorData): boolean {
      // Простая имитация оценки условий
      // В реальном приложении здесь был бы парсер выражений
      
      if (condition.includes('temperature > 28')) {
        return data.temperature !== undefined && data.temperature > 28;
      }
      
      if (condition.includes('motion = true')) {
        return data.motion === true;
      }
      
      if (condition.includes('light < 100')) {
        return data.light !== undefined && data.light < 100;
      }
      
      // Имитация проверки времени
      if (condition.includes('time > 23:00')) {
        const now = new Date();
        return now.getHours() > 23;
      }
      
      return Math.random() > 0.7; // Случайный триггер для демо
    }
  
    private executeRule(rule: AutomationRule, data: SensorData): void {
      console.log(`Выполнение правила: ${rule.name}`);
      
      // Обновляем историю
      this.triggerHistory.update(current => [...current, {
        ruleId: rule.id,
        timestamp: new Date()
      }]);
  
      // Обновляем правило
      this.rules.update(current => 
        current.map(r => 
          r.id === rule.id ? { ...r, lastTriggered: new Date() } : r
        )
      );
  
      // Эмитируем событие
      this.ruleTriggered.next({ ruleId: rule.id, data });
  
      // Выполняем действие (имитация)
      if (rule.action.includes('turnOn')) {
        // В реальном приложении здесь была бы команда устройству
        console.log(`Выполнено действие: ${rule.action}`);
      } else if (rule.action.includes('sendNotification')) {
        console.log(`Отправлено уведомление: ${rule.action}`);
      }
    }
  }
  
  // ============ ГЛАВНЫЙ КОМПОНЕНТ ============
  @Component({
    selector: 'app-root',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
      <div class="iot-platform">
        <!-- Заголовок -->
        <header class="platform-header">
          <h1>🏠 IoT Платформа</h1>
          <p class="subtitle">Вариант 15 - Сервисы для IoT устройств</p>
        </header>
  
        <!-- Общая статистика -->
        <div class="stats-panel">
          <div class="stat-card">
            <div class="stat-icon">📊</div>
            <div class="stat-info">
              <div class="stat-value">{{ devicesStats().total }}</div>
              <div class="stat-label">Устройств</div>
            </div>
          </div>
  
          <div class="stat-card">
            <div class="stat-icon">✅</div>
            <div class="stat-info">
              <div class="stat-value">{{ devicesStats().online }}</div>
              <div class="stat-label">Онлайн</div>
            </div>
          </div>
  
          <div class="stat-card">
            <div class="stat-icon">📈</div>
            <div class="stat-info">
              <div class="stat-value">{{ dataStats().total }}</div>
              <div class="stat-label">Данных</div>
            </div>
          </div>
  
          <div class="stat-card">
            <div class="stat-icon">⚡</div>
            <div class="stat-info">
              <div class="stat-value">{{ rulesStats().enabled }}</div>
              <div class="stat-label">Правил активно</div>
            </div>
          </div>
        </div>
  
        <!-- Сбор данных -->
        <section class="service-section data-collection">
          <h2>📡 Сбор данных с устройств</h2>
          
          <div class="service-controls">
            <button 
              class="btn" 
              [class.active]="isCollecting()"
              [disabled]="isCollecting()"
              (click)="startDataCollection()">
              {{ isCollecting() ? '⏸️ Сбор данных...' : '▶️ Начать сбор' }}
            </button>
            
            <button 
              class="btn btn-secondary"
              [disabled]="!isCollecting()"
              (click)="stopDataCollection()">
              ⏹️ Остановить
            </button>
  
            <button 
              class="btn"
              (click)="addNewDevice()">
              ➕ Добавить устройство
            </button>
          </div>
  
          <!-- Устройства -->
          <div class="devices-grid">
            <div 
              *ngFor="let device of devices()"
              class="device-card"
              [class.online]="device.status === 'online'"
              [class.offline]="device.status === 'offline'">
              
              <div class="device-header">
                <div class="device-type">{{ getDeviceTypeIcon(device.type) }}</div>
                <div class="device-status" [class]="device.status">
                  {{ device.status === 'online' ? '🟢' : '🔴' }}
                </div>
              </div>
              
              <h3 class="device-name">{{ device.name }}</h3>
              <p class="device-location">📍 {{ device.location }}</p>
              
              <div class="device-info">
                <span>🆔 {{ device.id }}</span>
                <span>📅 {{ device.lastSeen | date:'HH:mm' }}</span>
                <span *ngIf="device.battery">🔋 {{ device.battery }}%</span>
              </div>
              
              <button 
                class="btn btn-small"
                (click)="collectFromDevice(device.id)">
                📡 Собрать данные
              </button>
            </div>
          </div>
  
          <!-- Последние данные -->
          <div class="latest-data">
            <h3>📊 Последние данные</h3>
            
            <div *ngIf="latestData() as data" class="data-card">
              <div class="data-header">
                <span>Устройство: {{ data.deviceId }}</span>
                <span>{{ data.timestamp | date:'HH:mm:ss' }}</span>
              </div>
              
              <div class="data-values">
                <div *ngIf="data.temperature" class="data-value">
                  🌡️ {{ data.temperature | number:'1.1-1' }}°C
                </div>
                <div *ngIf="data.humidity" class="data-value">
                  💧 {{ data.humidity | number:'1.1-1' }}%
                </div>
                <div *ngIf="data.pressure" class="data-value">
                  📊 {{ data.pressure | number:'1.0-0' }} hPa
                </div>
                <div *ngIf="data.light" class="data-value">
                  💡 {{ data.light | number:'1.0-0' }} lux
                </div>
              </div>
            </div>
            
            <div *ngIf="!latestData()" class="no-data">
              Нет данных
            </div>
          </div>
        </section>
  
        <!-- Управление устройствами -->
        <section class="service-section device-management">
          <h2>🎮 Управление устройствами</h2>
          
          <div class="command-history">
            <h3>📝 История команд</h3>
            
            <div *ngIf="commandHistory().length === 0" class="empty-state">
              Нет выполненных команд
            </div>
            
            <div *ngFor="let cmd of commandHistory()" class="command-item">
              <div class="command-info">
                <span class="command-device">{{ cmd.deviceId }}</span>
                <span class="command-action">{{ cmd.command }}</span>
                <span class="command-time">{{ getRelativeTime(cmd) }}</span>
              </div>
            </div>
          </div>
  
          <div class="device-controls">
            <h3>⚙️ Управление</h3>
            
            <div class="control-group">
              <select [(ngModel)]="selectedDevice" class="control-select">
                <option value="">Выберите устройство</option>
                <option *ngFor="let device of onlineDevices()" [value]="device.id">
                  {{ device.name }}
                </option>
              </select>
              
              <div class="control-buttons">
                <button 
                  class="btn"
                  [disabled]="!selectedDevice || isCommandLoading(selectedDevice)"
                  (click)="sendCommand('turnOn')">
                  {{ isCommandLoading(selectedDevice) ? '⏳...' : '🔛 Включить' }}
                </button>
                
                <button 
                  class="btn btn-secondary"
                  [disabled]="!selectedDevice || isCommandLoading(selectedDevice)"
                  (click)="sendCommand('turnOff')">
                  {{ isCommandLoading(selectedDevice) ? '⏳...' : '🔌 Выключить' }}
                </button>
                
                <button 
                  class="btn"
                  [disabled]="!selectedDevice || isCommandLoading(selectedDevice)"
                  (click)="restartDevice()">
                  {{ isCommandLoading(selectedDevice) ? '⏳...' : '🔄 Перезагрузить' }}
                </button>
                
                <button 
                  class="btn"
                  [disabled]="!selectedDevice || isCommandLoading(selectedDevice)"
                  (click)="updateFirmware()">
                  {{ isCommandLoading(selectedDevice) ? '⏳...' : '📲 Обновить' }}
                </button>
              </div>
            </div>
  
            <!-- Статистика команд -->
            <div *ngIf="commandStats$ | async as stats" class="command-stats">
              <h4>📊 Статистика команд</h4>
              <p>Всего выполнено: {{ stats.total }}</p>
              <div *ngFor="let deviceId of objectKeys(stats.byDevice)" class="stat-item">
                {{ deviceId }}: {{ stats.byDevice[deviceId] }}
              </div>
            </div>
          </div>
        </section>
  
        <!-- Аналитика данных -->
        <section class="service-section data-analytics">
          <h2>📈 Аналитика данных</h2>
          
          <div class="analytics-controls">
            <select [(ngModel)]="analyticsDevice" class="control-select">
              <option value="">Выберите устройство</option>
              <option *ngFor="let device of devices()" [value]="device.id">
                {{ device.name }}
              </option>
            </select>
            
            <select [(ngModel)]="analyticsPeriod" class="control-select">
              <option value="hour">Час</option>
              <option value="day">День</option>
              <option value="week">Неделя</option>
              <option value="month">Месяц</option>
            </select>
            
            <button 
              class="btn"
              [disabled]="!analyticsDevice || isLoadingAnalytics(analyticsDevice + '-' + analyticsPeriod)"
              (click)="loadAnalytics()">
              {{ isLoadingAnalytics(analyticsDevice + '-' + analyticsPeriod) ? '⏳ Загрузка...' : '📊 Загрузить аналитику' }}
            </button>
            
            <button 
              class="btn"
              [disabled]="!analyticsDevice"
              (click)="generateReport()">
              📄 Создать отчет
            </button>
          </div>
  
          <!-- Результаты аналитики -->
          <div *ngIf="currentAnalytics$ | async as analytics" class="analytics-results">
            <h3>📊 Результаты аналитики</h3>
            
            <div class="analytics-card">
              <div class="analytics-header">
                <span>Устройство: {{ analytics.deviceId }}</span>
                <span>Период: {{ getPeriodName(analytics.period) }}</span>
              </div>
              
              <div class="analytics-values">
                <div *ngIf="analytics.avgTemperature" class="analytics-value">
                  <div class="value-label">Средняя температура</div>
                  <div class="value-number">{{ analytics.avgTemperature | number:'1.1-1' }}°C</div>
                </div>
                
                <div *ngIf="analytics.avgHumidity" class="analytics-value">
                  <div class="value-label">Средняя влажность</div>
                  <div class="value-number">{{ analytics.avgHumidity | number:'1.1-1' }}%</div>
                </div>
                
                <div *ngIf="analytics.maxTemperature" class="analytics-value">
                  <div class="value-label">Максимальная температура</div>
                  <div class="value-number">{{ analytics.maxTemperature | number:'1.1-1' }}°C</div>
                </div>
                
                <div *ngIf="analytics.minTemperature" class="analytics-value">
                  <div class="value-label">Минимальная температура</div>
                  <div class="value-number">{{ analytics.minTemperature | number:'1.1-1' }}°C</div>
                </div>
                
                <div class="analytics-value">
                  <div class="value-label">Точек данных</div>
                  <div class="value-number">{{ analytics.dataPoints }}</div>
                </div>
              </div>
            </div>
          </div>
  
          <!-- Сравнительная аналитика -->
          <div class="comparative-analytics">
            <h3>📊 Сравнительная аналитика</h3>
            
            <button 
              class="btn"
              (click)="loadComparativeAnalytics()">
              {{ isLoadingComparative ? '⏳ Загрузка...' : '📈 Сравнить устройства' }}
            </button>
            
            <div *ngIf="comparativeAnalytics$ | async as analyticsList" class="comparative-results">
              <div *ngFor="let analytics of analyticsList" class="comparative-item">
                <strong>{{ analytics.deviceId }}</strong>
                <span *ngIf="analytics.avgTemperature">
                  🌡️ {{ analytics.avgTemperature | number:'1.1-1' }}°C
                </span>
              </div>
            </div>
          </div>
        </section>
  
        <!-- Автоматизация процессов -->
        <section class="service-section automation">
          <h2>⚡ Автоматизация процессов</h2>
          
          <div class="automation-stats">
            <div class="stat-item">
              <span class="stat-label">Всего правил:</span>
              <span class="stat-value">{{ rulesStats().total }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Активных:</span>
              <span class="stat-value">{{ rulesStats().enabled }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Сработало:</span>
              <span class="stat-value">{{ rulesStats().triggered }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Статус:</span>
              <span class="stat-value">{{ isProcessing() ? 'Обработка...' : 'Готово' }}</span>
            </div>
          </div>
  
          <!-- Правила -->
          <div class="rules-list">
            <h3>📋 Правила автоматизации</h3>
            
            <button 
              class="btn"
              (click)="addNewRule()">
              ➕ Добавить правило
            </button>
            
            <div *ngFor="let rule of rules()" class="rule-card">
              <div class="rule-header">
                <h4>{{ rule.name }}</h4>
                <div class="rule-status">
                  <span 
                    class="toggle-btn"
                    [class.active]="rule.enabled"
                    (click)="toggleRule(rule.id)">
                    {{ rule.enabled ? '✅' : '⭕' }}
                  </span>
                </div>
              </div>
              
              <div class="rule-details">
                <div class="rule-condition">
                  <strong>Условие:</strong> {{ rule.condition }}
                </div>
                <div class="rule-action">
                  <strong>Действие:</strong> {{ rule.action }}
                </div>
                <div *ngIf="rule.lastTriggered" class="rule-last-triggered">
                  Последний запуск: {{ rule.lastTriggered | date:'HH:mm:ss' }}
                </div>
              </div>
            </div>
          </div>
  
          <!-- История триггеров -->
          <div class="trigger-history">
            <h3>🕐 История срабатываний</h3>
            
            <div *ngIf="triggerHistory().length === 0" class="empty-state">
              Нет срабатываний
            </div>
            
            <div *ngFor="let trigger of triggerHistory().slice().reverse().slice(0, 5)" class="trigger-item">
              <span class="trigger-rule">{{ getRuleName(trigger.ruleId) }}</span>
              <span class="trigger-time">{{ trigger.timestamp | date:'HH:mm:ss' }}</span>
            </div>
          </div>
        </section>
  
        <!-- Информация о сервисах -->
        <section class="services-info">
          <h2>🛠️ Использованные сервисы</h2>
          
          <div class="services-grid">
            <div class="service-card">
              <h3>📡 DataCollectionService</h3>
              <ul>
                <li>Сбор данных с IoT устройств</li>
                <li>Управление статусом устройств</li>
                <li>Хранение исторических данных</li>
                <li>Сигналы: devices, data, isCollecting</li>
              </ul>
            </div>
            
            <div class="service-card">
              <h3>🎮 DeviceManagementService</h3>
              <ul>
                <li>Управление командами устройств</li>
                <li>Обработка обновлений прошивки</li>
                <li>Статистика выполнения команд</li>
                <li>RxJS потоки: deviceStatusChanged$</li>
              </ul>
            </div>
            
            <div class="service-card">
              <h3>📈 DataAnalyticsService</h3>
              <ul>
                <li>Анализ исторических данных</li>
                <li>Сравнительная аналитика</li>
                <li>Генерация отчетов</li>
                <li>Кэширование результатов</li>
              </ul>
            </div>
            
            <div class="service-card">
              <h3>⚡ AutomationService</h3>
              <ul>
                <li>Автоматизация на основе правил</li>
                <li>Оценка условий в реальном времени</li>
                <li>Управление правилами</li>
                <li>Отслеживание срабатываний</li>
              </ul>
            </div>
          </div>
        </section>
  
        <!-- Футер -->
        <footer class="platform-footer">
          <p>Проект демонстрации сервисов для IoT платформы. Вариант 15.</p>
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
        background: linear-gradient(135deg, #1a1f35 0%, #0f172a 100%);
        color: #e2e8f0;
        min-height: 100vh;
      }
      
      .iot-platform {
        max-width: 1400px;
        margin: 0 auto;
        padding: 1rem;
      }
      
      /* Заголовок */
      .platform-header {
        text-align: center;
        margin-bottom: 2rem;
        padding: 2rem;
        background: linear-gradient(135deg, #0ea5e9 0%, #3b82f6 100%);
        border-radius: 1rem;
        box-shadow: 0 10px 25px rgba(14, 165, 233, 0.3);
      }
      
      .platform-header h1 {
        font-size: 2.5rem;
        margin-bottom: 0.5rem;
        background: white;
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      }
      
      .subtitle {
        font-size: 1.1rem;
        color: rgba(255, 255, 255, 0.9);
      }
      
      /* Статистика */
      .stats-panel {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
        margin-bottom: 2rem;
      }
      
      .stat-card {
        background: rgba(30, 41, 59, 0.8);
        border-radius: 1rem;
        padding: 1.5rem;
        display: flex;
        align-items: center;
        gap: 1rem;
        transition: all 0.3s;
        border: 1px solid rgba(100, 116, 139, 0.3);
      }
      
      .stat-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        border-color: #0ea5e9;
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
        color: #0ea5e9;
      }
      
      .stat-label {
        color: #94a3b8;
        font-size: 0.9rem;
      }
      
      /* Секции сервисов */
      .service-section {
        background: rgba(30, 41, 59, 0.8);
        border-radius: 1rem;
        padding: 2rem;
        margin-bottom: 2rem;
        border: 1px solid rgba(100, 116, 139, 0.3);
      }
      
      .service-section h2 {
        color: #0ea5e9;
        margin-bottom: 1.5rem;
        font-size: 1.5rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }
      
      .service-controls {
        display: flex;
        gap: 1rem;
        margin-bottom: 2rem;
        flex-wrap: wrap;
      }
      
      /* Кнопки */
      .btn {
        padding: 0.75rem 1.5rem;
        background: linear-gradient(135deg, #0ea5e9 0%, #3b82f6 100%);
        color: white;
        border: none;
        border-radius: 0.75rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s;
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
      }
      
      .btn:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 5px 15px rgba(14, 165, 233, 0.4);
      }
      
      .btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
        transform: none !important;
      }
      
      .btn.active {
        background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      }
      
      .btn-secondary {
        background: linear-gradient(135deg, #64748b 0%, #475569 100%);
      }
      
      .btn-small {
        padding: 0.5rem 1rem;
        font-size: 0.9rem;
      }
      
      /* Устройства */
      .devices-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
        gap: 1rem;
        margin-bottom: 2rem;
      }
      
      .device-card {
        background: rgba(15, 23, 42, 0.8);
        border-radius: 1rem;
        padding: 1.5rem;
        transition: all 0.3s;
        border: 2px solid transparent;
      }
      
      .device-card.online {
        border-color: #10b981;
      }
      
      .device-card.offline {
        border-color: #64748b;
        opacity: 0.7;
      }
      
      .device-card:hover {
        transform: translateY(-3px);
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
      }
      
      .device-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
      }
      
      .device-type {
        font-size: 1.5rem;
      }
      
      .device-status {
        font-size: 1.2rem;
      }
      
      .device-name {
        color: #e2e8f0;
        margin-bottom: 0.5rem;
        font-size: 1.2rem;
      }
      
      .device-location {
        color: #94a3b8;
        margin-bottom: 1rem;
        font-size: 0.9rem;
      }
      
      .device-info {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        margin-bottom: 1rem;
        font-size: 0.8rem;
        color: #64748b;
      }
      
      /* Данные */
      .latest-data {
        margin-top: 2rem;
      }
      
      .data-card {
        background: rgba(15, 23, 42, 0.8);
        border-radius: 1rem;
        padding: 1.5rem;
        border: 1px solid rgba(14, 165, 233, 0.3);
      }
      
      .data-header {
        display: flex;
        justify-content: space-between;
        margin-bottom: 1rem;
        color: #94a3b8;
        font-size: 0.9rem;
      }
      
      .data-values {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 1rem;
      }
      
      .data-value {
        background: rgba(14, 165, 233, 0.1);
        padding: 1rem;
        border-radius: 0.75rem;
        text-align: center;
        font-size: 1.2rem;
        border: 1px solid rgba(14, 165, 233, 0.2);
      }
      
      .no-data {
        text-align: center;
        padding: 2rem;
        color: #64748b;
        background: rgba(15, 23, 42, 0.8);
        border-radius: 1rem;
        border: 2px dashed #475569;
      }
      
      /* Управление устройствами */
      .command-history {
        background: rgba(15, 23, 42, 0.8);
        border-radius: 1rem;
        padding: 1.5rem;
        margin-bottom: 2rem;
        max-height: 300px;
        overflow-y: auto;
      }
      
      .command-item {
        padding: 1rem;
        background: rgba(30, 41, 59, 0.5);
        border-radius: 0.75rem;
        margin-bottom: 0.5rem;
        border-left: 4px solid #0ea5e9;
      }
      
      .command-info {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      
      .command-device {
        color: #0ea5e9;
        font-weight: 500;
      }
      
      .command-action {
        color: #e2e8f0;
        background: rgba(14, 165, 233, 0.1);
        padding: 0.25rem 0.5rem;
        border-radius: 0.5rem;
        font-size: 0.9rem;
      }
      
      .command-time {
        color: #94a3b8;
        font-size: 0.8rem;
      }
      
      .device-controls {
        background: rgba(15, 23, 42, 0.8);
        border-radius: 1rem;
        padding: 1.5rem;
      }
      
      .control-group {
        margin-bottom: 1.5rem;
      }
      
      .control-select {
        width: 100%;
        padding: 0.75rem;
        background: rgba(30, 41, 59, 0.8);
        border: 2px solid #475569;
        border-radius: 0.75rem;
        color: #e2e8f0;
        margin-bottom: 1rem;
        font-size: 1rem;
      }
      
      .control-select:focus {
        outline: none;
        border-color: #0ea5e9;
      }
      
      .control-buttons {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 0.5rem;
      }
      
      .command-stats {
        margin-top: 1.5rem;
        padding-top: 1.5rem;
        border-top: 1px solid rgba(100, 116, 139, 0.3);
      }
      
      .stat-item {
        padding: 0.5rem;
        background: rgba(14, 165, 233, 0.1);
        border-radius: 0.5rem;
        margin-bottom: 0.5rem;
        font-size: 0.9rem;
      }
      
      /* Аналитика */
      .analytics-controls {
        display: flex;
        gap: 1rem;
        margin-bottom: 2rem;
        flex-wrap: wrap;
      }
      
      .analytics-results {
        margin-bottom: 2rem;
      }
      
      .analytics-card {
        background: rgba(15, 23, 42, 0.8);
        border-radius: 1rem;
        padding: 1.5rem;
        border: 1px solid rgba(16, 185, 129, 0.3);
      }
      
      .analytics-header {
        display: flex;
        justify-content: space-between;
        margin-bottom: 1.5rem;
        color: #94a3b8;
        font-size: 0.9rem;
      }
      
      .analytics-values {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
      }
      
      .analytics-value {
        background: rgba(16, 185, 129, 0.1);
        padding: 1rem;
        border-radius: 0.75rem;
        border: 1px solid rgba(16, 185, 129, 0.2);
      }
      
      .value-label {
        color: #94a3b8;
        font-size: 0.9rem;
        margin-bottom: 0.5rem;
      }
      
      .value-number {
        font-size: 1.5rem;
        font-weight: bold;
        color: #10b981;
      }
      
      .comparative-analytics {
        background: rgba(15, 23, 42, 0.8);
        border-radius: 1rem;
        padding: 1.5rem;
      }
      
      .comparative-results {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
        margin-top: 1rem;
      }
      
      .comparative-item {
        padding: 1rem;
        background: rgba(30, 41, 59, 0.5);
        border-radius: 0.75rem;
        border-left: 4px solid #f59e0b;
      }
      
      /* Автоматизация */
      .automation-stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
        margin-bottom: 2rem;
        background: rgba(15, 23, 42, 0.8);
        padding: 1.5rem;
        border-radius: 1rem;
      }
      
      .rules-list {
        background: rgba(15, 23, 42, 0.8);
        border-radius: 1rem;
        padding: 1.5rem;
        margin-bottom: 2rem;
      }
      
      .rule-card {
        background: rgba(30, 41, 59, 0.5);
        border-radius: 0.75rem;
        padding: 1.5rem;
        margin-bottom: 1rem;
        border-left: 4px solid #8b5cf6;
      }
      
      .rule-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
      }
      
      .rule-header h4 {
        color: #e2e8f0;
        font-size: 1.1rem;
      }
      
      .toggle-btn {
        cursor: pointer;
        font-size: 1.2rem;
        transition: all 0.3s;
      }
      
      .toggle-btn.active {
        color: #10b981;
      }
      
      .rule-details {
        color: #94a3b8;
        font-size: 0.9rem;
      }
      
      .rule-details > div {
        margin-bottom: 0.5rem;
      }
      
      .trigger-history {
        background: rgba(15, 23, 42, 0.8);
        border-radius: 1rem;
        padding: 1.5rem;
        max-height: 300px;
        overflow-y: auto;
      }
      
      .trigger-item {
        padding: 1rem;
        background: rgba(30, 41, 59, 0.5);
        border-radius: 0.75rem;
        margin-bottom: 0.5rem;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-left: 4px solid #ef4444;
      }
      
      .trigger-rule {
        color: #e2e8f0;
        font-weight: 500;
      }
      
      .trigger-time {
        color: #94a3b8;
        font-size: 0.8rem;
      }
      
      .empty-state {
        text-align: center;
        padding: 2rem;
        color: #64748b;
        font-style: italic;
      }
      
      /* Информация о сервисах */
      .services-info {
        background: rgba(30, 41, 59, 0.8);
        border-radius: 1rem;
        padding: 2rem;
        margin-bottom: 2rem;
      }
      
      .services-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 1.5rem;
        margin-top: 1.5rem;
      }
      
      .service-card {
        background: rgba(15, 23, 42, 0.8);
        border-radius: 1rem;
        padding: 1.5rem;
        border: 1px solid rgba(100, 116, 139, 0.3);
      }
      
      .service-card h3 {
        color: #0ea5e9;
        margin-bottom: 1rem;
        font-size: 1.1rem;
      }
      
      .service-card ul {
        list-style: none;
        padding-left: 0;
      }
      
      .service-card li {
        padding: 0.5rem 0;
        color: #94a3b8;
        border-bottom: 1px solid rgba(100, 116, 139, 0.2);
        font-size: 0.9rem;
      }
      
      .service-card li:last-child {
        border-bottom: none;
      }
      
      /* Футер */
      .platform-footer {
        text-align: center;
        padding: 2rem;
        color: #94a3b8;
        background: rgba(15, 23, 42, 0.8);
        border-radius: 1rem;
        border: 1px solid rgba(100, 116, 139, 0.3);
      }
      
      .platform-footer p {
        margin: 0.5rem 0;
      }
      
      /* Адаптивность */
      @media (max-width: 768px) {
        .iot-platform {
          padding: 0.5rem;
        }
        
        .platform-header h1 {
          font-size: 2rem;
        }
        
        .service-controls,
        .analytics-controls,
        .control-buttons {
          flex-direction: column;
        }
        
        .btn {
          width: 100%;
          justify-content: center;
        }
        
        .devices-grid {
          grid-template-columns: 1fr;
        }
        
        .data-values,
        .analytics-values {
          grid-template-columns: 1fr;
        }
        
        .services-grid {
          grid-template-columns: 1fr;
        }
      }
    `]
  })
  export class AppComponent implements OnInit, OnDestroy {
    // Инжектируем сервисы
    private dataService = inject(DataCollectionService);
    private deviceService = inject(DeviceManagementService);
    private analyticsService = inject(DataAnalyticsService);
    private automationService = inject(AutomationService);
  
    // Подписки для отписки в ngOnDestroy
    private subscriptions: Subscription[] = [];
  
    // Состояние компонента
    selectedDevice: string = '';
    analyticsDevice: string = '';
    analyticsPeriod: 'hour' | 'day' | 'week' | 'month' = 'day';
    isLoadingComparative = false;
  
    // Сигналы из сервисов
    devices = this.dataService.devicesSignal;
    isCollecting = this.dataService.isCollectingSignal;
    latestData = this.dataService.latestData;
    commandHistory = this.deviceService.commandHistorySignal;
    isCommandLoading = this.deviceService.isLoadingSignal;
    rules = this.automationService.rulesSignal;
    isProcessing = this.automationService.isProcessingSignal;
    triggerHistory = this.automationService.triggerHistorySignal;
  
    // Вычисляемые значения
    onlineDevices = computed(() => 
      this.devices().filter(d => d.status === 'online')
    );
  
    devicesStats = computed(() => ({
      total: this.dataService.totalDevices(),
      online: this.dataService.onlineDevices()
    }));
  
    dataStats = computed(() => ({
      total: this.dataService.dataSignal().length
    }));
  
    rulesStats = computed(() => ({
      total: this.rules().length,
      enabled: this.rules().filter(r => r.enabled).length,
      triggered: this.triggerHistory().length
    }));
  
    // RxJS потоки
    commandStats$ = this.deviceService.getCommandStats();
    currentAnalytics$ = this.analyticsService.getDeviceAnalytics('sensor-001', 'day');
    comparativeAnalytics$ = this.analyticsService.getComparativeAnalytics(['sensor-001', 'sensor-002'], 'day');
  
    ngOnInit() {
      // Подписываемся на события
      const deviceStatusSub = this.deviceService.deviceStatusChanged$.subscribe(event => {
        if (event) {
          console.log(`Статус устройства ${event.deviceId} изменен: ${event.status}`);
        }
      });
  
      const ruleTriggeredSub = this.automationService.ruleTriggered$.subscribe(event => {
        if (event) {
          console.log(`Сработало правило: ${event.ruleId}`);
        }
      });
  
      this.subscriptions.push(deviceStatusSub, ruleTriggeredSub);
    }
  
    ngOnDestroy() {
      // Отписываемся от всех подписок
      this.subscriptions.forEach(sub => sub.unsubscribe());
      this.dataService.stopDataCollection();
    }
  
    // Методы для работы с устройствами
    startDataCollection(): void {
      this.dataService.startDataCollection(3000);
    }
  
    stopDataCollection(): void {
      this.dataService.stopDataCollection();
    }
  
    addNewDevice(): void {
      const newDevice: Omit<IoTDevice, 'id' | 'lastSeen'> = {
        name: `Новое устройство ${Date.now().toString().slice(-4)}`,
        type: 'sensor',
        status: 'online',
        location: 'Новая локация',
        firmware: '1.0.0',
        battery: 100
      };
  
      this.dataService.addDevice(newDevice).subscribe({
        next: (device) => console.log('Добавлено устройство:', device),
        error: (err) => console.error('Ошибка добавления:', err.message)
      });
    }
  
    collectFromDevice(deviceId: string): void {
      this.dataService.collectDataFromDevice(deviceId).subscribe({
        next: (data) => console.log('Собраны данные:', data),
        error: (err) => console.error('Ошибка сбора:', err.message)
      });
    }
  
    // Методы управления устройствами
    sendCommand(command: string): void {
      if (!this.selectedDevice) return;
  
      const deviceCommand: DeviceCommand = {
        deviceId: this.selectedDevice,
        command: command as any
      };
  
      this.deviceService.sendCommand(deviceCommand).subscribe({
        next: () => console.log(`Команда ${command} выполнена`),
        error: (err) => console.error('Ошибка команды:', err.message)
      });
    }
  
    restartDevice(): void {
      if (!this.selectedDevice) return;
  
      this.deviceService.restartDevice(this.selectedDevice).subscribe({
        next: () => console.log('Устройство перезагружено'),
        error: (err) => console.error('Ошибка перезагрузки:', err.message)
      });
    }
  
    updateFirmware(): void {
      if (!this.selectedDevice) return;
  
      this.deviceService.updateFirmware(this.selectedDevice, '2.0.0').subscribe({
        next: () => console.log('Прошивка обновлена'),
        error: (err) => console.error('Ошибка обновления:', err.message)
      });
    }
  
    // Методы аналитики
    loadAnalytics(): void {
      if (!this.analyticsDevice) return;
  
      this.analyticsService.getDeviceAnalytics(this.analyticsDevice, this.analyticsPeriod).subscribe({
        next: (analytics) => console.log('Аналитика загружена:', analytics),
        error: (err) => console.error('Ошибка аналитики:', err.message)
      });
    }
  
    generateReport(): void {
      if (!this.analyticsDevice) return;
  
      this.analyticsService.generateReport([this.analyticsDevice], this.analyticsPeriod).subscribe({
        next: (report) => {
          console.log('Отчет создан:', report);
          // В реальном приложении здесь был бы показ или скачивание отчета
        },
        error: (err) => console.error('Ошибка отчета:', err.message)
      });
    }
  
    loadComparativeAnalytics(): void {
      this.isLoadingComparative = true;
      this.analyticsService.getComparativeAnalytics(['sensor-001', 'sensor-002'], this.analyticsPeriod).subscribe({
        next: () => this.isLoadingComparative = false,
        error: (err) => {
          console.error('Ошибка сравнения:', err.message);
          this.isLoadingComparative = false;
        }
      });
    }
  
    // Методы автоматизации
    addNewRule(): void {
      const newRule: Omit<AutomationRule, 'id'> = {
        name: `Новое правило ${Date.now().toString().slice(-4)}`,
        condition: 'temperature > 25',
        action: 'sendNotification "Температура высокая"',
        enabled: true
      };
  
      this.automationService.addRule(newRule).subscribe({
        next: (rule) => console.log('Добавлено правило:', rule),
        error: (err) => console.error('Ошибка добавления:', err.message)
      });
    }
  
    toggleRule(ruleId: string): void {
      this.automationService.toggleRule(ruleId).subscribe({
        next: () => console.log('Правило обновлено'),
        error: (err) => console.error('Ошибка обновления:', err.message)
      });
    }
  
    // Вспомогательные методы
    getDeviceTypeIcon(type: string): string {
      const icons: { [key: string]: string } = {
        'sensor': '📡',
        'actuator': '⚡',
        'gateway': '🌐'
      };
      return icons[type] || '📱';
    }
  
    getRelativeTime(cmd: DeviceCommand): string {
      // Простая имитация времени
      return 'только что';
    }
  
    isLoadingAnalytics(key: string): boolean {
      return this.analyticsService.isLoadingSignal()[key] || false;
    }
  
    getPeriodName(period: string): string {
      const names: { [key: string]: string } = {
        'hour': 'час',
        'day': 'день',
        'week': 'неделя',
        'month': 'месяц'
      };
      return names[period] || period;
    }
  
    getRuleName(ruleId: string): string {
      const rule = this.rules().find(r => r.id === ruleId);
      return rule?.name || ruleId;
    }
  
    objectKeys(obj: any): string[] {
      return Object.keys(obj || {});
    }
  }