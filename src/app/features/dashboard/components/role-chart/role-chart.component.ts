import {
  AfterViewInit,
  Component,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { UserService, RoleDistribution } from '../../../../core/services/user.service';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';

type ChartType = import('chart.js').Chart;

@Component({
  selector: 'app-role-chart',
  standalone: true,
  imports: [CommonModule, LoadingSpinnerComponent],
  template: `
    <div class="card p-5 h-full flex flex-col animate-slide-up" style="animation-delay: 0.1s">
      <div class="flex items-center justify-between mb-5">
        <div>
          <h3 class="font-display font-bold text-base" style="color: var(--color-dark)">
            Role Distribution
          </h3>
          <p class="text-xs mt-0.5" style="color: var(--color-text-muted)">
            Users by permission level
          </p>
        </div>
        <div class="w-9 h-9 rounded-lg flex items-center justify-center"
             style="background: rgba(28,73,128,0.08)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
               stroke="var(--color-navy)" stroke-width="2" stroke-linecap="round">
            <path d="M21.21 15.89A10 10 0 1 1 8 2.83"/>
            <path d="M22 12A10 10 0 0 0 12 2v10z"/>
          </svg>
        </div>
      </div>

      <!-- Loading state -->
      <div *ngIf="isLoading" class="flex-1 flex items-center justify-center min-h-48">
        <app-loading-spinner
          [size]="28"
          label="Loading chart..."
          containerClass="text-gray-400"
        />
      </div>

      <!-- Chart canvas -->
      <div [class.hidden]="isLoading" class="flex-1 flex flex-col items-center">
        <div class="relative w-full max-w-xs mx-auto" style="height: 200px">
          <canvas #chartCanvas aria-label="Role distribution chart"></canvas>
          <!-- Total users center label -->
          <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span class="text-2xl font-display font-bold" style="color: var(--color-dark)">
              {{ totalUsers }}
            </span>
            <span class="text-xs" style="color: var(--color-text-muted)">total users</span>
          </div>
        </div>

        <!-- Legend -->
        <div class="w-full mt-4 space-y-2">
          <div
            *ngFor="let item of legendItems; trackBy: trackByRole"
            class="flex items-center justify-between px-3 py-2.5 rounded-xl transition-all"
            style="background: #f8fafc"
          >
            <div class="flex items-center gap-2.5">
              <div
                class="w-3 h-3 rounded-full flex-shrink-0"
                [style.background]="item.color"
              ></div>
              <span class="text-sm font-medium" style="color: var(--color-dark)">
                {{ item.label }}
              </span>
            </div>
            <div class="flex items-center gap-2">
              <div
                class="h-1.5 rounded-full transition-all duration-700"
                [style.width.px]="getBarWidth(item.value)"
                [style.background]="item.color"
                [style.opacity]="item.value === 0 ? '0.2' : '1'"
              ></div>
              <span class="text-sm font-semibold font-mono w-5 text-right"
                    style="color: var(--color-dark)">
                {{ item.value }}
              </span>
              <span class="text-xs w-9 text-right" style="color: var(--color-text-muted)">
                {{ getPercent(item.value) }}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class RoleChartComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;

  private readonly userService = inject(UserService);
  private readonly destroy$ = new Subject<void>();

  private chart: ChartType | null = null;
  isLoading = true;
  totalUsers = 0;
  distribution: RoleDistribution = { Admin: 0, Editor: 0, Viewer: 0 };

  readonly COLORS = {
    Admin: '#1c4980',
    Editor: '#f59e0b',
    Viewer: '#22c55e',
  };

  get legendItems() {
    return [
      { label: 'Admin', value: this.distribution.Admin, color: this.COLORS.Admin },
      { label: 'Editor', value: this.distribution.Editor, color: this.COLORS.Editor },
      { label: 'Viewer', value: this.distribution.Viewer, color: this.COLORS.Viewer },
    ];
  }

  ngOnInit(): void {
    this.userService.totalUsers$
      .pipe(takeUntil(this.destroy$))
      .subscribe((t) => (this.totalUsers = t));
  }

  ngAfterViewInit(): void {
    this.initChart();
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
    this.destroy$.next();
    this.destroy$.complete();
  }

  private async initChart(): Promise<void> {
    // Lazy-load Chart.js via dynamic import
    const { Chart, ArcElement, DoughnutController, Tooltip, Legend } =
      await import('chart.js');

    Chart.register(ArcElement, DoughnutController, Tooltip, Legend);

    this.isLoading = false;

    // Subscribe to distribution and update chart
    this.userService.roleDistribution$
      .pipe(takeUntil(this.destroy$))
      .subscribe((dist) => {
        this.distribution = dist;
        if (!this.chart) {
          this.createChart(Chart, dist);
        } else {
          this.updateChart(dist);
        }
      });
  }

  private createChart(ChartClass: typeof import('chart.js').Chart, dist: RoleDistribution): void {
    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    this.chart = new ChartClass(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Admin', 'Editor', 'Viewer'],
        datasets: [
          {
            data: [dist.Admin, dist.Editor, dist.Viewer],
            backgroundColor: [
              this.COLORS.Admin,
              this.COLORS.Editor,
              this.COLORS.Viewer,
            ],
            borderWidth: 3,
            borderColor: '#ffffff',
            hoverBorderWidth: 4,
            hoverOffset: 6,
          },
        ],
      },
      options: {
        cutout: '72%',
        responsive: true,
        maintainAspectRatio: false,
        animation: {
          animateRotate: true,
          duration: 600,
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const val = ctx.parsed as number;
                const total = (ctx.dataset.data as number[]).reduce(
                  (a: number, b: number) => a + b,
                  0
                );
                const pct = total > 0 ? Math.round((val / total) * 100) : 0;
                return ` ${val} users (${pct}%)`;
              },
            },
            backgroundColor: '#1e293b',
            padding: 12,
            cornerRadius: 8,
            titleFont: { family: 'DM Sans', size: 13, weight: 'bold' },
            bodyFont: { family: 'DM Sans', size: 12 },
          },
        },
      },
    }) as ChartType;
  }

  private updateChart(dist: RoleDistribution): void {
    if (!this.chart) return;
    const dataset = this.chart.data.datasets[0];
    dataset.data = [dist.Admin, dist.Editor, dist.Viewer];
    this.chart.update('active');
  }

  getPercent(value: number): number {
    if (this.totalUsers === 0) return 0;
    return Math.round((value / this.totalUsers) * 100);
  }

  getBarWidth(value: number): number {
    if (this.totalUsers === 0) return 0;
    return Math.round((value / this.totalUsers) * 60);
  }

  trackByRole(_: number, item: { label: string }): string {
    return item.label;
  }
}
