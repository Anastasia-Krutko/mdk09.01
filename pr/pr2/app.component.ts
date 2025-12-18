import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <div class="app-container">
      <header class="app-header">
        <div class="header-content">
          <h1>
            <i class="header-icon">⚙️</i>
            Настройки приложения
          </h1>
          <p class="app-subtitle">Вариант 15 - Управление настройками с предпросмотром</p>
        </div>
      </header>

      <main class="app-main">
        <app-settings></app-settings>
      </main>

      <footer class="app-footer">
        <div class="footer-content">
          <p>Проект выполнен в рамках задания по Angular. Вариант 15.</p>
          <p>Студентка 3 курса, Frontend Developer</p>
          <div class="tech-stack">
            <span class="tech-badge">Angular 17</span>
            <span class="tech-badge">TypeScript</span>
            <span class="tech-badge">Modern CSS</span>
          </div>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    }

    .app-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 1.5rem 0;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    }

    .header-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 2rem;
    }

    .app-header h1 {
      margin: 0;
      font-size: 2.2rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .header-icon {
      font-size: 2rem;
    }

    .app-subtitle {
      margin: 0.5rem 0 0;
      opacity: 0.9;
      font-size: 1.1rem;
    }

    .app-main {
      flex: 1;
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
      width: 100%;
    }

    .app-footer {
      background: #2c3e50;
      color: #ecf0f1;
      padding: 2rem 0;
      margin-top: auto;
    }

    .footer-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 2rem;
      text-align: center;
    }

    .app-footer p {
      margin: 0.5rem 0;
      opacity: 0.9;
    }

    .tech-stack {
      display: flex;
      justify-content: center;
      gap: 0.75rem;
      margin-top: 1rem;
    }

    .tech-badge {
      background: rgba(255, 255, 255, 0.1);
      padding: 0.4rem 0.8rem;
      border-radius: 20px;
      font-size: 0.9rem;
      font-weight: 500;
    }

    @media (max-width: 768px) {
      .app-main {
        padding: 1rem;
      }

      .app-header h1 {
        font-size: 1.8rem;
      }

      .header-content, .footer-content {
        padding: 0 1rem;
      }
    }
  `]
})
export class AppComponent {}