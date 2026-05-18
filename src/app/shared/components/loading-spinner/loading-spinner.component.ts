import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex items-center justify-center" [class]="containerClass">
      <svg
        class="animate-spin"
        [style.width.px]="size"
        [style.height.px]="size"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          cx="12" cy="12" r="10"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-dasharray="60"
          stroke-dashoffset="20"
          opacity="0.25"
        />
        <path
          d="M12 2a10 10 0 0 1 10 10"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
        />
      </svg>
      <span *ngIf="label" class="ml-2 text-sm font-medium" style="color:inherit">
        {{ label }}
      </span>
    </div>
  `,
})
export class LoadingSpinnerComponent {
  @Input() size = 20;
  @Input() label = '';
  @Input() containerClass = '';
}
