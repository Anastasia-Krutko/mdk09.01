import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <div class="app">
      <header class="header">
        <h1>🎓 Образовательная платформа</h1>
        <p class="subtitle">Вариант 15 - Курсы, уроки, тесты и прогресс</p>
      </header>
      
      <nav class="nav">
        <a routerLink="/courses" routerLinkActive="active">Курсы</a>
        <a routerLink="/progress" routerLinkActive="active">Мой прогресс</a>
      </nav>
      
      <main class="main">
        <router-outlet></router-outlet>
      </main>
      
      <footer class="footer">
        <p>Студентка 3 курса, Frontend Developer</p>
      </footer>
    </div>
  `,
  styles: [`
    .app {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      font-family: system-ui, -apple-system, sans-serif;
    }
    
    .header {
      background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
      color: white;
      padding: 1.5rem;
      text-align: center;
    }
    
    .header h1 {
      margin: 0;
      font-size: 1.8rem;
    }
    
    .subtitle {
      margin: 0.5rem 0 0;
      opacity: 0.9;
    }
    
    .nav {
      background: white;
      border-bottom: 1px solid #e5e7eb;
      padding: 1rem;
      display: flex;
      gap: 1rem;
      justify-content: center;
    }
    
    .nav a {
      text-decoration: none;
      color: #6b7280;
      padding: 0.5rem 1rem;
      border-radius: 0.5rem;
      transition: all 0.2s;
    }
    
    .nav a:hover {
      background: #f3f4f6;
      color: #4f46e5;
    }
    
    .nav a.active {
      background: #4f46e5;
      color: white;
    }
    
    .main {
      flex: 1;
      padding: 1rem;
      max-width: 1200px;
      margin: 0 auto;
      width: 100%;
    }
    
    .footer {
      background: #1f2937;
      color: white;
      text-align: center;
      padding: 1rem;
      margin-top: auto;
    }
  `]
})
export class AppComponent {}