import { Routes } from '@angular/router';
import { CourseListComponent } from './components/course-list/course-list.component';
import { CourseDetailComponent } from './components/course-detail/course-detail.component';
import { LessonPlayerComponent } from './components/lesson-player/lesson-player.component';
import { QuizComponent } from './components/quiz/quiz.component';
import { ProgressTrackerComponent } from './components/progress-tracker/progress-tracker.component';

export const routes: Routes = [
  { path: '', redirectTo: '/courses', pathMatch: 'full' },
  { path: 'courses', component: CourseListComponent },
  { path: 'course/:id', component: CourseDetailComponent },
  { path: 'lesson/:courseId/:lessonId', component: LessonPlayerComponent },
  { path: 'quiz/:courseId/:lessonId', component: QuizComponent },
  { path: 'progress', component: ProgressTrackerComponent },
  { path: '**', redirectTo: '/courses' }
];