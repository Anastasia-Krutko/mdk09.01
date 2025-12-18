import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'Counter App';
  
  // Обработчик изменения значения счетчика
  onValueChange(value: number): void {
    console.log('Новое значение счетчика:', value);
    // Здесь можно добавить дополнительную логику
  }
}