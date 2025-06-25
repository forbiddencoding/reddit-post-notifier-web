import {Routes} from '@angular/router';
import {App} from './app';
import {scheduleResolver} from './features/schedule/schedule-resolver';

export const routes: Routes = [
  {
    path: '',
    component: App,
    children: [
      {
        path: '',
        loadComponent: () => import('./features/list/list').then(m => m.List),
      },
      {
        path: 'new',
        loadComponent: () => import('./features/schedule/schedule').then(m => m.ScheduleComponent),
      },
      {
        path: 'schedule/:id',
        resolve: {
          schedule: scheduleResolver
        },
        loadComponent: () => import('./features/schedule/schedule').then(m => m.ScheduleComponent),
      }
    ]
  },
  {
    path: '404',
    redirectTo: '',
    pathMatch: 'full'
  }
];
