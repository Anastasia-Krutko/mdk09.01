import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <div class="app">
      <header class="header">
        <h1>📊 Трекер привычек</h1>
        <p class="subtitle">Вариант 15 - Реактивный трекер с сигналами</p>
      </header>
      
      <main class="main">
        <app-habit-tracker></app-habit-tracker>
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
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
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
    
    .main {
      flex: 1;
      padding: 1rem;
      max-width: 1200px;
      margin: 0 auto;
      width: 100%;
    }
    
    .footer {
      background: #2c3e50;
      color: white;
      text-align: center;
      padding: 1rem;
      margin-top: auto;
    }
  `]
})
export class AppComponent {}