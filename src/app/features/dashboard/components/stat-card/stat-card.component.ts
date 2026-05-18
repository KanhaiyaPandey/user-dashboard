import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="stat-card flex items-start gap-4">
      <div
        class="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
        [style.background]="iconBg"
      >
        <span [innerHTML]="icon"></span>
      </div>
      <div class="min-w-0">
        <p class="text-xs font-semibold uppercase tracking-wider mb-1"
           style="color: var(--color-text-muted); letter-spacing: 0.06em">
          {{ label }}
        </p>
        <p class="text-2xl font-display font-bold" style="color: var(--color-dark)">
          {{ value }}
        </p>
        <p *ngIf="sub" class="text-xs mt-0.5" style="color: var(--color-text-muted)">
          {{ sub }}
        </p>
      </div>
    </div>
  `,
})
export class StatCardComponent {
  @Input({ required: true }) label!: string;
  @Input({ required: true }) value!: string | number;
  @Input({ required: true }) icon!: string;
  @Input() iconBg = 'rgba(28,73,128,0.08)';
  @Input() sub = '';
}
