import { TestBed } from '@angular/core/testing';
import { ResolveFn } from '@angular/router';

import { scheduleResolver } from './schedule-resolver';
import {Schedule} from '../../core/services/schedule';

describe('scheduleResolver', () => {
  const executeResolver: ResolveFn<Schedule | undefined> = (...resolverParameters) =>
      TestBed.runInInjectionContext(() => scheduleResolver(...resolverParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeResolver).toBeTruthy();
  });
});
