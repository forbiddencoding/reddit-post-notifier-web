import {ResolveFn, Router} from '@angular/router';
import {inject} from '@angular/core';
import {Schedule, ScheduleService} from '../../core/services/schedule';
import {catchError, EMPTY, tap} from 'rxjs';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const scheduleResolver: ResolveFn<Schedule | undefined> = (route, state) => {
  const scheduleService = inject(ScheduleService);
  const router = inject(Router);
  const scheduleId = route.paramMap.get('id');

  if (!scheduleId) {
    void router.navigate(['/404']);
    return EMPTY;
  }


  return scheduleService.getScheduleByID(scheduleId).pipe(
    tap(schedule => {
      if (!schedule) {
        void router.navigate(['/404']);
      }
    }),
    catchError(() => {
      void router.navigate(['/404']);
      return EMPTY;
    })
  );
};
