import {
  Component,
  inject,
  OnDestroy,
  OnInit,
  ViewContainerRef,
  ComponentRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';

import { UserService } from '../../core/services/user.service';
import { ToastService } from '../../core/services/toast.service';
import { UserFormData } from '../../core/models/user.model';

import { SidebarComponent } from './components/sidebar/sidebar.component';
import { UserTableComponent } from './components/user-table/user-table.component';
import { RoleChartComponent } from './components/role-chart/role-chart.component';
import { StatCardComponent } from './components/stat-card/stat-card.component';
import { ToastContainerComponent } from '../../shared/components/toast-container/toast-container.component';

// We'll lazy load UserFormComponent
type UserFormComponentType = import('./components/user-form/user-form.component').UserFormComponent;

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    SidebarComponent,
    UserTableComponent,
    RoleChartComponent,
    StatCardComponent,
    ToastContainerComponent,
  ],
  template: `
    <!-- Two-column layout: sidebar + main -->
    <div class="dashboard-layout">

      <!-- Sidebar (hidden on mobile) -->
      <div class="hidden lg:block">
        <app-sidebar />
      </div>

      <!-- Main content area -->
      <div class="flex flex-col min-h-screen overflow-x-hidden">

        <!-- Top nav (mobile + header) -->
        <header class="sticky top-0 z-20 bg-white/80 backdrop-blur-sm border-b"
                style="border-color: var(--color-border)">
          <div class="flex items-center justify-between px-5 py-3.5">
            <!-- Mobile logo -->
            <div class="flex items-center gap-2 lg:hidden">
              <div class="w-8 h-8 rounded-lg flex items-center justify-center"
                   style="background: var(--color-navy)">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                     stroke="white" stroke-width="2.5" stroke-linecap="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
              </div>
              <span class="font-display font-bold text-sm" style="color: var(--color-dark)">
                UserHub
              </span>
            </div>

            <div class="hidden lg:block">
              <h1 class="font-display font-bold text-lg" style="color: var(--color-dark)">
                User Management
              </h1>
              <p class="text-xs" style="color: var(--color-text-muted)">
                Manage team members and their roles
              </p>
            </div>

            <!-- Header actions -->
            <div class="flex items-center gap-3 ml-auto">
              <!-- Notification dot -->
              <button class="relative w-9 h-9 rounded-lg flex items-center justify-center
                             border transition-colors hover:bg-gray-50"
                      style="border-color: var(--color-border); color: var(--color-text-muted)"
                      aria-label="Notifications">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                     stroke="currentColor" stroke-width="2" stroke-linecap="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                </svg>
                <span class="absolute top-2 right-2 w-2 h-2 rounded-full"
                      style="background: var(--color-navy)"></span>
              </button>

              <!-- Add User (header shortcut) -->
              <button class="btn btn-primary" (click)="openAddUserModal()">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                     stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <line x1="19" y1="8" x2="19" y2="14"/>
                  <line x1="22" y1="11" x2="16" y2="11"/>
                </svg>
                <span class="hidden sm:inline">Add User</span>
              </button>
            </div>
          </div>
        </header>

        <!-- Page body -->
        <main class="flex-1 p-5 space-y-5">

          <!-- Stat cards row -->
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <app-stat-card
              label="Total Users"
              [value]="totalUsers"
              [icon]="icons.users"
              iconBg="rgba(28,73,128,0.08)"
              sub="Active accounts"
            />
            <app-stat-card
              label="Admins"
              [value]="dist.Admin"
              [icon]="icons.admin"
              iconBg="rgba(220,38,38,0.08)"
              sub="Full access"
            />
            <app-stat-card
              label="Editors"
              [value]="dist.Editor"
              [icon]="icons.editor"
              iconBg="rgba(245,158,11,0.08)"
              sub="Can edit content"
            />
            <app-stat-card
              label="Viewers"
              [value]="dist.Viewer"
              [icon]="icons.viewer"
              iconBg="rgba(34,197,94,0.08)"
              sub="Read-only access"
            />
          </div>

          <!-- Table + Chart row -->
          <div class="grid grid-cols-1 xl:grid-cols-3 gap-5">
            <!-- Table takes 2/3 width on xl -->
            <div class="xl:col-span-2">
              <app-user-table (addUser)="openAddUserModal()" />
            </div>
            <!-- Chart takes 1/3 -->
            <div>
              <app-role-chart />
            </div>
          </div>

        </main>
      </div>
    </div>

    <!-- Toast notifications -->
    <app-toast-container />

    <!-- Modal host: UserFormComponent injected here dynamically -->
    <ng-container #modalHost></ng-container>
  `,
})
export class DashboardComponent implements OnInit, OnDestroy {
  private readonly userService = inject(UserService);
  private readonly toastService = inject(ToastService);
  private readonly vcr = inject(ViewContainerRef);
  private readonly destroy$ = new Subject<void>();

  private modalRef: ComponentRef<UserFormComponentType> | null = null;

  totalUsers = 0;
  dist = { Admin: 0, Editor: 0, Viewer: 0 };

  // Icon SVGs for stat cards
  readonly icons = {
    users: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-navy)" stroke-width="2" stroke-linecap="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    admin: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2" stroke-linecap="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    editor: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2" stroke-linecap="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>`,
    viewer: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  };

  ngOnInit(): void {
    this.userService.totalUsers$
      .pipe(takeUntil(this.destroy$))
      .subscribe((t) => (this.totalUsers = t));

    this.userService.roleDistribution$
      .pipe(takeUntil(this.destroy$))
      .subscribe((d) => (this.dist = d));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.closeModal();
  }

  // ── Lazy-load UserFormComponent ──────────────────────────────
  async openAddUserModal(): Promise<void> {
    if (this.modalRef) return;

    // Dynamic import — code-splits the form module
    const { UserFormComponent } = await import(
      './components/user-form/user-form.component'
    );

    this.modalRef = this.vcr.createComponent(UserFormComponent);

    this.modalRef.instance.userAdded.subscribe((data: UserFormData) => {
      this.userService.addUser(data);
      this.toastService.show(
        `${data.name} added as ${data.role} successfully!`,
        'success'
      );
      this.closeModal();
    });

    this.modalRef.instance.closed.subscribe(() => {
      this.closeModal();
    });
  }

  private closeModal(): void {
    this.modalRef?.destroy();
    this.modalRef = null;
  }
}
