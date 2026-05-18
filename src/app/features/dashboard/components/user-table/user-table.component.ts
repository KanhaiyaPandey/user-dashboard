import {
  Component,
  EventEmitter,
  inject,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { UserService, PaginatedUsers } from '../../../../core/services/user.service';
import { User, UserRole } from '../../../../core/models/user.model';
import { InitialsPipe } from '../../../../shared/pipes/initials.pipe';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  selector: 'app-user-table',
  standalone: true,
  imports: [CommonModule, FormsModule, InitialsPipe],
  template: `
    <div class="card overflow-hidden animate-slide-up">
      <!-- Toolbar -->
      <div class="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between p-5 border-b"
           style="border-color: var(--color-border)">
        <div class="flex flex-col sm:flex-row gap-3 flex-1 min-w-0">
          <!-- Search -->
          <div class="search-wrapper flex-1 max-w-xs">
            <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <circle cx="11" cy="11" r="8"/>
              <path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              type="search"
              class="search-input w-full"
              placeholder="Search users..."
              [ngModel]="searchQuery"
              (ngModelChange)="onSearch($event)"
              aria-label="Search users"
            />
          </div>

          <!-- Role filter -->
          <select
            class="form-select"
            style="width: 140px"
            [ngModel]="roleFilter"
            (ngModelChange)="onRoleFilter($event)"
            aria-label="Filter by role"
          >
            <option value="All">All Roles</option>
            <option value="Admin">Admin</option>
            <option value="Editor">Editor</option>
            <option value="Viewer">Viewer</option>
          </select>
        </div>

        <button class="btn btn-primary flex-shrink-0" (click)="addUser.emit()">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add User
        </button>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto">
        <table class="data-table" aria-label="Users table">
          <thead>
            <tr>
              <th style="width: 40%">User</th>
              <th class="hidden sm:table-cell" style="width: 30%">Email</th>
              <th style="width: 20%">Role</th>
              <th style="width: 10%; text-align: right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <!-- Loading skeletons -->
            <ng-container *ngIf="isLoading">
              <tr *ngFor="let i of [1,2,3,4,5]">
                <td>
                  <div class="flex items-center gap-3">
                    <div class="skeleton w-9 h-9 rounded-full"></div>
                    <div class="skeleton h-4 rounded w-32"></div>
                  </div>
                </td>
                <td class="hidden sm:table-cell">
                  <div class="skeleton h-4 rounded w-40"></div>
                </td>
                <td>
                  <div class="skeleton h-6 rounded-full w-16"></div>
                </td>
                <td></td>
              </tr>
            </ng-container>

            <!-- Empty state -->
            <ng-container *ngIf="!isLoading && paginated && paginated.users.length === 0">
              <tr>
                <td colspan="4">
                  <div class="empty-state">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none"
                         stroke="currentColor" stroke-width="1.5" stroke-linecap="round"
                         class="mb-3 opacity-30">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                      <circle cx="9" cy="7" r="4"/>
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                      <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                    </svg>
                    <p class="font-semibold">No users found</p>
                    <p class="text-sm mt-1">
                      {{ searchQuery ? 'Try a different search term.' : 'Add your first user to get started.' }}
                    </p>
                  </div>
                </td>
              </tr>
            </ng-container>

            <!-- Data rows -->
            <tr *ngFor="let user of paginated?.users; trackBy: trackById">
              <!-- User name + avatar -->
              <td>
                <div class="flex items-center gap-3">
                  <div
                    class="avatar text-white"
                    [style.background]="user.avatarColor"
                    [attr.aria-label]="user.name + ' avatar'"
                  >
                    {{ user.name | initials }}
                  </div>
                  <div class="min-w-0">
                    <div class="font-semibold text-sm truncate" style="color: var(--color-dark)">
                      {{ user.name }}
                    </div>
                    <div class="text-xs sm:hidden truncate" style="color: var(--color-text-muted)">
                      {{ user.email }}
                    </div>
                  </div>
                </div>
              </td>

              <!-- Email (hidden on xs) -->
              <td class="hidden sm:table-cell">
                <span class="text-sm" style="color: var(--color-text-muted); font-family: 'JetBrains Mono', monospace; font-size: 12px">
                  {{ user.email }}
                </span>
              </td>

              <!-- Role badge -->
              <td>
                <span class="role-badge" [ngClass]="user.role.toLowerCase()">
                  <span
                    class="w-1.5 h-1.5 rounded-full"
                    [style.background]="getRoleDotColor(user.role)"
                  ></span>
                  {{ user.role }}
                </span>
              </td>

              <!-- Actions -->
              <td style="text-align: right">
                <button
                  class="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:bg-red-50 hover:text-red-500 ml-auto"
                  style="color: var(--color-text-muted)"
                  (click)="confirmDelete(user)"
                  [attr.aria-label]="'Delete ' + user.name"
                  title="Delete user"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                       stroke="currentColor" stroke-width="2" stroke-linecap="round">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6l-1 14H6L5 6"/>
                    <path d="M10 11v6"/>
                    <path d="M14 11v6"/>
                    <path d="M9 6V4h6v2"/>
                  </svg>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Footer: count + pagination -->
      <div *ngIf="paginated && !isLoading"
           class="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-4 border-t"
           style="border-color: var(--color-border)">
        <p class="text-sm" style="color: var(--color-text-muted)">
          Showing
          <span class="font-semibold" style="color: var(--color-dark)">
            {{ (paginated.page - 1) * paginated.pageSize + 1 }}–{{ min(paginated.page * paginated.pageSize, paginated.total) }}
          </span>
          of
          <span class="font-semibold" style="color: var(--color-dark)">{{ paginated.total }}</span>
          users
        </p>

        <div class="flex items-center gap-1.5" *ngIf="paginated.totalPages > 1">
          <button
            class="pagination-btn"
            (click)="goToPage(paginated.page - 1)"
            [disabled]="paginated.page <= 1"
            aria-label="Previous page"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>

          <button
            *ngFor="let p of getPages(paginated.totalPages)"
            class="pagination-btn"
            [class.active]="p === paginated.page"
            (click)="goToPage(p)"
            [attr.aria-label]="'Page ' + p"
            [attr.aria-current]="p === paginated.page ? 'page' : null"
          >
            {{ p }}
          </button>

          <button
            class="pagination-btn"
            (click)="goToPage(paginated.page + 1)"
            [disabled]="paginated.page >= paginated.totalPages"
            aria-label="Next page"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                 stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div class="modal-overlay" *ngIf="userToDelete" (click)="cancelDelete()">
      <div class="modal-container" style="max-width: 400px" (click)="$event.stopPropagation()">
        <div class="modal-body text-center" style="padding-top: 32px; padding-bottom: 8px">
          <div class="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
               style="background: #fef2f2">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
                 stroke="#dc2626" stroke-width="2" stroke-linecap="round">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6l-1 14H6L5 6"/>
              <path d="M10 11v6"/>
              <path d="M14 11v6"/>
              <path d="M9 6V4h6v2"/>
            </svg>
          </div>
          <h3 class="text-base font-display font-bold mb-1" style="color: var(--color-dark)">
            Delete User
          </h3>
          <p class="text-sm" style="color: var(--color-text-muted)">
            Are you sure you want to remove
            <strong style="color: var(--color-dark)">{{ userToDelete.name }}</strong>?
            This action cannot be undone.
          </p>
        </div>
        <div class="modal-footer justify-center gap-3">
          <button class="btn btn-ghost" (click)="cancelDelete()">Cancel</button>
          <button class="btn btn-danger" style="background: #dc2626; color: white;"
                  (click)="deleteUser()">Delete User</button>
        </div>
      </div>
    </div>
  `,
})
export class UserTableComponent implements OnInit, OnDestroy {
  @Output() readonly addUser = new EventEmitter<void>();

  private readonly userService = inject(UserService);
  private readonly toastService = inject(ToastService);
  private readonly destroy$ = new Subject<void>();

  paginated: PaginatedUsers | null = null;
  isLoading = true;
  searchQuery = '';
  roleFilter: UserRole | 'All' = 'All';
  userToDelete: User | null = null;

  ngOnInit(): void {
    // Brief loading state to show skeleton
    setTimeout(() => {
      this.isLoading = false;
    }, 600);

    this.userService.paginatedUsers$
      .pipe(takeUntil(this.destroy$))
      .subscribe((p) => (this.paginated = p));

    this.userService.searchQuery$
      .pipe(takeUntil(this.destroy$))
      .subscribe((q) => (this.searchQuery = q));

    this.userService.roleFilter$
      .pipe(takeUntil(this.destroy$))
      .subscribe((r) => (this.roleFilter = r));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSearch(query: string): void {
    this.userService.setSearchQuery(query);
  }

  onRoleFilter(role: UserRole | 'All'): void {
    this.userService.setRoleFilter(role);
  }

  goToPage(page: number): void {
    this.userService.setPage(page);
  }

  confirmDelete(user: User): void {
    this.userToDelete = user;
  }

  cancelDelete(): void {
    this.userToDelete = null;
  }

  deleteUser(): void {
    if (this.userToDelete) {
      const name = this.userToDelete.name;
      this.userService.deleteUser(this.userToDelete.id);
      this.toastService.show(`${name} has been removed.`, 'success');
      this.userToDelete = null;
    }
  }

  getRoleDotColor(role: UserRole): string {
    const map: Record<UserRole, string> = {
      Admin: '#dc2626',
      Editor: '#d97706',
      Viewer: '#16a34a',
    };
    return map[role];
  }

  getPages(total: number): number[] {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  min(a: number, b: number): number {
    return Math.min(a, b);
  }

  trackById(_: number, user: User): string {
    return user.id;
  }
}
