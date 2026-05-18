import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed bottom-6 right-6 z-50 flex flex-col gap-3 pointer-events-none"
         aria-live="polite" aria-label="Notifications">
      <div
        *ngFor="let toast of toastSvc.toasts(); trackBy: trackById"
        class="toast pointer-events-auto"
        [class.success]="toast.type === 'success'"
        [class.error]="toast.type === 'error'"
        role="alert"
      >
        <!-- Icon -->
        <svg *ngIf="toast.type === 'success'" width="18" height="18" viewBox="0 0 24 24"
             fill="none" stroke="#22c55e" stroke-width="2.5" stroke-linecap="round">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        <svg *ngIf="toast.type === 'error'" width="18" height="18" viewBox="0 0 24 24"
             fill="none" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round">
          <circle cx="12" cy="12" r="10"/>
          <line x1="15" y1="9" x2="9" y2="15"/>
          <line x1="9" y1="9" x2="15" y2="15"/>
        </svg>
        <svg *ngIf="toast.type === 'info'" width="18" height="18" viewBox="0 0 24 24"
             fill="none" stroke="#3b82f6" stroke-width="2.5" stroke-linecap="round">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>

        <span>{{ toast.message }}</span>

        <button
          class="ml-2 opacity-60 hover:opacity-100 transition-opacity"
          (click)="toastSvc.dismiss(toast.id)"
          aria-label="Dismiss"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
    </div>
  `,
})
export class ToastContainerComponent {
  readonly toastSvc = inject(ToastService);
  trackById = (_: number, t: { id: string }) => t.id;
}
