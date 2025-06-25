import {ChangeDetectionStrategy, Component, inject, OnInit, signal} from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent, MatDialogRef,
  MatDialogTitle
} from '@angular/material/dialog';
import {MatButton} from '@angular/material/button';

@Component({
  selector: 'app-delete-dialog',
  imports: [
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatButton,
    MatDialogClose
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './delete-dialog.html',
  styleUrl: './delete-dialog.scss'
})
export class DeleteDialog implements OnInit {
  readonly #dialogRef = inject(MatDialogRef<DeleteDialog>)
  readonly data = inject(MAT_DIALOG_DATA)

  readonly submitDelay = signal<boolean>(false)

  ngOnInit(): void {
    setTimeout(() => {
      this.submitDelay.update(() => true)
    }, 3_000)
  }

  close(): void {
    this.#dialogRef.close()
  }
}
