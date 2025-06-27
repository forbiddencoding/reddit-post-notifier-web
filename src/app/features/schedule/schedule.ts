import {ChangeDetectionStrategy, Component, inject, OnDestroy, OnInit, signal} from '@angular/core';
import {MatButton, MatIconButton} from '@angular/material/button';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {MatTab, MatTabGroup} from '@angular/material/tabs';
import {MatTooltip} from '@angular/material/tooltip';
import {MatError, MatFormField, MatHint, MatLabel} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatInput} from '@angular/material/input';
import {FormArray, FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatCheckbox} from '@angular/material/checkbox';
import {MatOption, MatSelect} from '@angular/material/select';
import {MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {Schedule, ScheduleService, SnowflakeID} from '../../core/services/schedule';
import {Subject, take, takeUntil} from 'rxjs';
import {MatDivider} from '@angular/material/divider';
import {DatePipe, NgIf, NgTemplateOutlet} from '@angular/common';
import {MatList, MatListItem} from '@angular/material/list';
import {MatAutocomplete, MatAutocompleteTrigger} from '@angular/material/autocomplete';
import {MatSnackBar} from '@angular/material/snack-bar';
import {animate, query, stagger, style, transition, trigger} from '@angular/animations';
import {BreakpointObserver, Breakpoints} from '@angular/cdk/layout';

type CronExpressions = {
  expression: string
  description: string
}

@Component({
  selector: 'app-schedule',
  imports: [
    MatIconButton,
    RouterLink,
    MatTooltip,
    MatFormField,
    MatLabel,
    MatInput,
    MatHint,
    MatIcon,
    MatButton,
    MatTabGroup,
    MatTab,
    ReactiveFormsModule,
    MatCheckbox,
    MatSelect,
    MatOption,
    MatError,
    MatCard,
    MatCardContent,
    MatCardActions,
    MatDivider,
    DatePipe,
    MatCardHeader,
    MatCardTitle,
    MatList,
    MatListItem,
    MatAutocompleteTrigger,
    MatAutocomplete,
    NgIf,
    NgTemplateOutlet,
  ],
  animations: [
    trigger('cardAnimation', [
      transition(':enter', [
        style({opacity: 0, transform: 'translateY(-20px)'}),
        animate('300ms ease-out', style({opacity: 1, transform: 'translateY(0)'}))
      ]),
      transition(':leave', [
        style({opacity: 1, transform: 'translateY(0)'}),
        animate('250ms ease-in', style({opacity: 0, transform: 'translateY(20px)'}))
      ])
    ]),
    trigger('listAnimation', [
      transition('* => *', [
        query(':enter', [
          style({opacity: 0, transform: 'translateY(-20px)'}),
          stagger('50ms', [
            animate('300ms ease-out', style({opacity: 1, transform: 'translateY(0)'}))
          ])
        ], {optional: true}),
        query(':leave', [
          style({opacity: 1, transform: 'translateY(0)'}),
          stagger('50ms', [
            animate('250ms ease-in', style({opacity: 0, transform: 'translateY(20px)'}))
          ])
        ], {optional: true})
      ])
    ])
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './schedule.html',
  styleUrl: './schedule.scss'
})
export class ScheduleComponent implements OnInit, OnDestroy {
  readonly #destroyed$ = new Subject<void>();

  readonly #route = inject(ActivatedRoute)
  readonly #fb = inject(FormBuilder)
  readonly #snackBar = inject(MatSnackBar)
  readonly #router = inject(Router)

  readonly service = inject(ScheduleService)

  scheduleForm = this.#fb.group({
    keyword: ['', [Validators.required, Validators.maxLength(120)]],
    schedule: ['0 0 * * *', Validators.required],
    subreddits: this.#fb.array([], [Validators.required]),
    recipients: this.#fb.array([], [Validators.required]),
  })

  get subreddits(): FormArray {
    return this.scheduleForm.get('subreddits') as FormArray
  }

  get recipients(): FormArray {
    return this.scheduleForm.get('recipients') as FormArray
  }

  readonly data: Schedule | undefined = {...this.#route.snapshot.data['schedule']}
  readonly cronExpressions: CronExpressions[] = [
    {
      expression: '0,30 * * * *',
      description: 'Every half hour (at minutes 0 and 30)'
    },
    {
      expression: '0 * * * *',
      description: 'Every hour (at minute 0)'
    },
    {
      expression: '0 0 * * *',
      description: 'Daily at midnight'
    },
    {
      expression: '0 12 * * *',
      description: 'Daily at noon'
    }
  ]

  readonly isMobile = signal<boolean>(false)

  constructor() {
    inject(BreakpointObserver).observe([
      Breakpoints.Handset,
      Breakpoints.Tablet,
    ]).pipe(
      takeUntil(this.#destroyed$)
    ).subscribe({
      next: result => {
        this.isMobile.set(result.matches)
      }
    })
  }

  ngOnInit(): void {
    if (this.data && Object.keys(this.data).length > 0) {
      this.scheduleForm.reset()

      this.data.subreddits.forEach(() => this.addSubreddit())
      this.data.recipients.forEach(() => this.addRecipient())
      this.scheduleForm.patchValue(this.data)
    }
  }

  ngOnDestroy(): void {
    this.#destroyed$.next()
    this.#destroyed$.complete()
  }

  addSubreddit(): void {
    if (this.subreddits.length >= this.service.maxSubreddits) {
      return
    }

    const group = this.#fb.group({
      id: [null],
      subreddit: ['', Validators.required],
      includeNSFW: [false, Validators.required],
      sort: ['new', Validators.required],
      restrictSubreddit: [false, Validators.required],
    })
    this.subreddits.push(group)
  }

  removeSubreddit(index: number): void {
    this.subreddits.removeAt(index)
  }

  addRecipient(): void {
    if (this.recipients.length >= this.service.maxRecipients) {
      return
    }

    const group = this.#fb.group({
      id: [null],
      address: ['', [Validators.required, Validators.email]], // Changed this line as well for consistency
    })
    this.recipients.push(group)
  }

  removeRecipient(index: number): void {
    this.recipients.removeAt(index)
  }

  submit(): void {
    if (!this.scheduleForm.valid) {
      this.scheduleForm.markAllAsDirty()
      this.#snackBar.open('Invalid Form. Please check your inputs.', undefined, {
        duration: 5_000
      })
      return
    }

    const values = {...this.scheduleForm.value}

    if (this.data && Object.keys(this.data).length > 0) {
      this.service.updateSchedule(this.data.id as SnowflakeID, values).pipe(
        take(1),
      ).subscribe({
        next: () => {
          this.#snackBar.open('Successfully updated Schedule.', undefined, {
            duration: 5_000
          })
          void this.#router.navigate(['/'])
        },
        error: () => {
          this.#snackBar.open('Failed to update Schedule.', undefined, {
            duration: 5_000
          })
        }
      })
    } else {
      this.service.createSchedule(values).pipe(
        take(1)
      ).subscribe({
        next: () => {
          this.#snackBar.open('Successfully created Schedule.', undefined, {
            duration: 5_000
          })
          void this.#router.navigate(['/'])
        },
        error: () => {
          this.#snackBar.open('Failed to create Schedule.', undefined, {
            duration: 5_000
          })
        }
      })

    }
  }
}
