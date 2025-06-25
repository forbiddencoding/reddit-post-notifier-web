import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {map, Observable} from 'rxjs';
import {environment} from '../../../environments/environment';

export type SnowflakeID = string | number;

export enum ExecutionStatus {
  NONE = 'NONE',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export type Subreddit = {
  id: SnowflakeID
  subreddit: string
  includeNSFW: string
  sort: string
  restrictSubreddit: string
}

export type Recipient = {
  id: SnowflakeID
  address: string
}

export type Schedule = {
  id: SnowflakeID
  keyword: string
  subreddits: Subreddit[]
  recipients: Recipient[]
  schedule: string
  nextActionTimes?: string[]
  paused?: boolean
  lastExecutionStatus?: ExecutionStatus

}

export type GetSchedulesResponse = {
  schedules: Schedule[]
}

@Injectable({
  providedIn: 'root'
})
export class ScheduleService {
  readonly #http = inject(HttpClient)

  readonly #maxSubreddits = 10
  readonly #maxRecipients = 10

  get maxSubreddits(): number {
    return this.#maxSubreddits;
  }

  get maxRecipients(): number {
    return this.#maxRecipients;
  }

  loadSchedules(): Observable<Schedule[]> {
    return this.#http.get<GetSchedulesResponse>(`${environment.apiUrl}/v1/schedule`, {
      observe: 'response'
    }).pipe(
      map(response => response.body?.schedules as Schedule[])
    )
  }

  getScheduleByID(id: SnowflakeID): Observable<Schedule> {
    return this.#http.get<Schedule>(`${environment.apiUrl}/v1/schedule/${id}`, {
      observe: 'response'
    }).pipe(
      map(response => response.body as Schedule),
    )
  }

  deleteScheduleByID(id: SnowflakeID): Observable<void | null> {
    return this.#http.delete<void>(`${environment.apiUrl}/v1/schedule/${id}`, {
      observe: 'response'
    }).pipe(
      map(response => response.body)
    )
  }

  createSchedule(schedule: Record<string, unknown>): Observable<unknown> {
    return this.#http.post<void>(`${environment.apiUrl}/v1/schedule`, schedule, {
      observe: 'response'
    }).pipe(
      map(response => response.body as unknown),
    )
  }

  updateSchedule(id: SnowflakeID, schedule: Record<string, unknown>): Observable<unknown> {
    return this.#http.put(`${environment.apiUrl}/v1/schedule/${id}`, schedule, {
      observe: 'response'
    }).pipe(
      map(response => response.body as unknown),
    )
  }
}
