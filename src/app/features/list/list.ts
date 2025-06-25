import {AfterViewInit, ChangeDetectionStrategy, Component, inject, OnDestroy, signal, viewChild} from '@angular/core';
import {
  MatCell,
  MatCellDef,
  MatColumnDef,
  MatHeaderCell,
  MatHeaderCellDef,
  MatHeaderRow,
  MatHeaderRowDef,
  MatNoDataRow,
  MatRow,
  MatRowDef,
  MatTable,
  MatTableDataSource
} from '@angular/material/table';
import {Schedule, ScheduleService, SnowflakeID} from '../../core/services/schedule';
import {MatPaginator} from '@angular/material/paginator';
import {animate, query, stagger, style, transition, trigger} from '@angular/animations';
import {RouterLink} from '@angular/router';
import {MatTooltip} from '@angular/material/tooltip';
import {MatIcon} from '@angular/material/icon';
import {filter, map, noop, OperatorFunction, Subject, switchMap, take, takeUntil, tap} from 'rxjs';
import {MatButton, MatIconButton} from '@angular/material/button';
import {MatDialog} from '@angular/material/dialog';
import {DeleteDialog} from '../../shared/components/delete-dialog/delete-dialog';
import {MatSnackBar} from '@angular/material/snack-bar';
import {MatInput, MatSuffix} from '@angular/material/input';
import {MatFormField, MatLabel} from '@angular/material/form-field';

@Component({
  selector: 'app-list',
  imports: [
    MatTable,
    MatColumnDef,
    MatHeaderCell,
    MatHeaderCellDef,
    MatCell,
    MatCellDef,
    MatHeaderRow,
    MatHeaderRowDef,
    MatRow,
    MatRowDef,
    MatPaginator,
    MatNoDataRow,
    RouterLink,
    MatTooltip,
    MatIcon,
    MatIconButton,
    MatFormField,
    MatLabel,
    MatInput,
    MatButton,
  ],
  animations: [
    trigger('listAnimation', [
      transition('* <=> *', [
        query(':enter', style({opacity: 0, transform: 'translateY(32px)'}), {optional: true}),
        query(':enter', [
          stagger('0s', animate('550ms ease-out', style({opacity: 1, transform: 'translateY(0)'})))
        ], {optional: true})
      ])
    ])
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './list.html',
  styleUrl: './list.scss'
})
export class List implements AfterViewInit, OnDestroy {
  readonly #destroyed$ = new Subject<void>();

  readonly displayedColumns = signal<string[]>(['keyword', 'schedule', 'subreddits', 'recipients', 'actions'])
  readonly pageSizeOptions = signal<number[]>([10, 50, 100])
  readonly dataSource = new MatTableDataSource<Schedule>([])

  readonly paginator = viewChild(MatPaginator)

  readonly #scheduleService = inject(ScheduleService)
  readonly #dialog = inject(MatDialog)
  readonly #snackbar = inject(MatSnackBar)


  ngAfterViewInit(): void {
    this.loadSchedules()
  }

  ngOnDestroy(): void {
    this.#destroyed$.complete()
  }

  filter(event: Event): void {
    this.dataSource.filter = (event.target as HTMLInputElement).value.trim().toLowerCase()
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage()
    }
  }

  deleteSchedule(id: SnowflakeID): void {
    this.#dialog.open(DeleteDialog).afterClosed().pipe(
      filter(v => !!v) as OperatorFunction<boolean | undefined, boolean>,
      switchMap(() => this.#scheduleService.deleteScheduleByID(id).pipe(
        take(1),
        tap({
          next: () => {
            this.#snackbar.open('Schedule has been deleted.', undefined, {
              duration: 5_000,
            })
            this.loadSchedules()
          },
          error: () => {
            this.#snackbar.open('Schedule could not be deleted.', undefined, {
              duration: 5_000,
            })
          }
        }),
      )),
      take(1)
    ).subscribe(noop)
  }

  loadSchedules(): void {
    void this.#scheduleService.loadSchedules().pipe(
      map(data => {
        this.dataSource.data = data;
        this.dataSource.paginator = this.paginator()!
      }),
      takeUntil(this.#destroyed$)
    ).subscribe(noop)
  }
}
