import {
  Component,
  EventEmitter,
  inject,
  OnInit,
  Output,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UserFormData, UserRole } from '../../../../core/models/user.model';
import { UserService } from '../../../../core/services/user.service';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LoadingSpinnerComponent],
  template: `
    <div class="modal-overlay" (mousedown)="onOverlayClick($event)">
      <div
        class="modal-container"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        (mousedown)="$event.stopPropagation()"
      >
        <!-- Header -->
        <div class="modal-header">
          <div>
            <h2
              id="modal-title"
              class="text-lg font-display font-bold"
              style="color: var(--color-dark)"
            >
              Add New User
            </h2>
            <p class="text-sm mt-0.5" style="color: var(--color-text-muted)">
              Fill in the details below to create a user.
            </p>
          </div>
          <button
            class="w-9 h-9 rounded-lg flex items-center justify-center transition-all hover:bg-gray-100"
            style="color: var(--color-text-muted)"
            (click)="cancel()"
            aria-label="Close modal"
            type="button"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <!-- Body -->
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="modal-body" novalidate>
          <!-- Name -->
          <div class="mb-5">
            <label for="name" class="form-label">
              Full Name <span style="color:#dc2626">*</span>
            </label>
            <input
              id="name"
              type="text"
              formControlName="name"
              class="form-input"
              [class.error]="isInvalid('name')"
              placeholder="e.g. Alexandra Chen"
              autocomplete="name"
            />
            <ng-container *ngIf="isInvalid('name')">
              <span class="form-error" *ngIf="form.get('name')?.errors?.['required']">
                Name is required.
              </span>
              <span class="form-error" *ngIf="form.get('name')?.errors?.['minlength']">
                Name must be at least 2 characters.
              </span>
              <span class="form-error" *ngIf="form.get('name')?.errors?.['maxlength']">
                Name cannot exceed 60 characters.
              </span>
              <span class="form-error" *ngIf="form.get('name')?.errors?.['pattern']">
                Name can only contain letters, spaces, hyphens, and apostrophes.
              </span>
            </ng-container>
          </div>

          <!-- Email -->
          <div class="mb-5">
            <label for="email" class="form-label">
              Email Address <span style="color:#dc2626">*</span>
            </label>
            <input
              id="email"
              type="email"
              formControlName="email"
              class="form-input"
              [class.error]="isInvalid('email')"
              placeholder="user@company.com"
              autocomplete="email"
            />
            <ng-container *ngIf="isInvalid('email')">
              <span class="form-error" *ngIf="form.get('email')?.errors?.['required']">
                Email is required.
              </span>
              <span class="form-error" *ngIf="form.get('email')?.errors?.['email']">
                Please enter a valid email address.
              </span>
              <span class="form-error" *ngIf="form.get('email')?.errors?.['emailExists']">
                This email is already registered.
              </span>
            </ng-container>
          </div>

          <!-- Role -->
          <div class="mb-2">
            <label for="role" class="form-label">
              Role <span style="color:#dc2626">*</span>
            </label>
            <select
              id="role"
              formControlName="role"
              class="form-select"
              [class.error]="isInvalid('role')"
            >
              <option value="" disabled>Select a role</option>
              <option value="Admin">Admin</option>
              <option value="Editor">Editor</option>
              <option value="Viewer">Viewer</option>
            </select>
            <ng-container *ngIf="isInvalid('role')">
              <span class="form-error" *ngIf="form.get('role')?.errors?.['required']">
                Please select a role.
              </span>
            </ng-container>

            <!-- Role description hints -->
            <div class="mt-3 grid grid-cols-3 gap-2" *ngIf="!isInvalid('role')">
              <div
                *ngFor="let hint of roleHints"
                class="p-2.5 rounded-lg border text-center transition-all cursor-pointer"
                [style.borderColor]="form.get('role')?.value === hint.role ? hint.color : 'var(--color-border)'"
                [style.background]="form.get('role')?.value === hint.role ? hint.bg : 'transparent'"
                (click)="form.get('role')?.setValue(hint.role)"
              >
                <div class="text-lg mb-0.5">{{ hint.icon }}</div>
                <div class="text-xs font-semibold" [style.color]="hint.color">
                  {{ hint.role }}
                </div>
                <div class="text-xs mt-0.5" style="color: var(--color-text-muted)">
                  {{ hint.desc }}
                </div>
              </div>
            </div>
          </div>
        </form>

        <!-- Footer -->
        <div class="modal-footer">
          <button type="button" class="btn btn-ghost" (click)="cancel()">
            Cancel
          </button>
          <button
            type="submit"
            class="btn btn-primary"
            [disabled]="form.invalid || isSubmitting"
            (click)="onSubmit()"
          >
            <app-loading-spinner
              *ngIf="isSubmitting"
              [size]="16"
              class="text-white"
            />
            <svg *ngIf="!isSubmitting" width="16" height="16" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            {{ isSubmitting ? 'Adding...' : 'Add User' }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class UserFormComponent implements OnInit {
  @Output() readonly userAdded = new EventEmitter<UserFormData>();
  @Output() readonly closed = new EventEmitter<void>();

  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);

  form!: FormGroup;
  isSubmitting = false;

  readonly roleHints = [
    { role: 'Admin' as UserRole, icon: '👑', desc: 'Full access', color: '#dc2626', bg: '#fef2f2' },
    { role: 'Editor' as UserRole, icon: '✏️', desc: 'Can edit', color: '#d97706', bg: '#fffbeb' },
    { role: 'Viewer' as UserRole, icon: '👁️', desc: 'Read only', color: '#16a34a', bg: '#f0fdf4' },
  ];

  ngOnInit(): void {
    this.form = this.fb.group({
      name: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(60),
          Validators.pattern(/^[a-zA-ZÀ-ÿ\s'\-]+$/),
        ],
      ],
      email: [
        '',
        [Validators.required, Validators.email],
        [this.emailExistsValidator.bind(this)],
      ],
      role: ['', Validators.required],
    });
  }

  isInvalid(field: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;

    // Simulate a brief async op for UX feedback
    setTimeout(() => {
      const data: UserFormData = this.form.getRawValue();
      this.userAdded.emit(data);
      this.isSubmitting = false;
    }, 500);
  }

  cancel(): void {
    this.closed.emit();
  }

  onOverlayClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-overlay')) {
      this.cancel();
    }
  }

  // Async validator to check duplicate emails
  private emailExistsValidator(
    control: AbstractControl
  ): Promise<ValidationErrors | null> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const email = control.value;
        if (typeof email === 'string' && email && this.userService.emailExists(email)) {
          resolve({ emailExists: true });
        } else {
          resolve(null);
        }
      }, 200);
    });
  }
}
