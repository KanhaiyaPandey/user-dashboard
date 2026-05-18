import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, combineLatest, map } from 'rxjs';
import {
  User,
  UserFormData,
  UserRole,
  AVATAR_COLORS,
} from '../models/user.model';

export interface RoleDistribution {
  Admin: number;
  Editor: number;
  Viewer: number;
}

export interface PaginatedUsers {
  users: User[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const SEED_USERS: User[] = [
  {
    id: '1',
    name: 'Alexandra Chen',
    email: 'alex.chen@company.com',
    role: 'Admin',
    createdAt: new Date('2024-01-15'),
    avatarColor: '#1c4980',
  },
  {
    id: '2',
    name: 'Marcus Thompson',
    email: 'm.thompson@company.com',
    role: 'Editor',
    createdAt: new Date('2024-02-20'),
    avatarColor: '#7c3aed',
  },
  {
    id: '3',
    name: 'Priya Sharma',
    email: 'p.sharma@company.com',
    role: 'Viewer',
    createdAt: new Date('2024-03-05'),
    avatarColor: '#db2777',
  },
  {
    id: '4',
    name: 'James O\'Brien',
    email: 'j.obrien@company.com',
    role: 'Editor',
    createdAt: new Date('2024-03-18'),
    avatarColor: '#16a34a',
  },
  {
    id: '5',
    name: 'Sofia Rodriguez',
    email: 's.rodriguez@company.com',
    role: 'Viewer',
    createdAt: new Date('2024-04-01'),
    avatarColor: '#0891b2',
  },
  {
    id: '6',
    name: 'Kenji Watanabe',
    email: 'k.watanabe@company.com',
    role: 'Admin',
    createdAt: new Date('2024-04-10'),
    avatarColor: '#4f46e5',
  },
  {
    id: '7',
    name: 'Emma Williams',
    email: 'e.williams@company.com',
    role: 'Viewer',
    createdAt: new Date('2024-04-22'),
    avatarColor: '#d97706',
  },
  {
    id: '8',
    name: 'Liam Johnson',
    email: 'l.johnson@company.com',
    role: 'Editor',
    createdAt: new Date('2024-05-03'),
    avatarColor: '#dc2626',
  },
];

@Injectable({ providedIn: 'root' })
export class UserService {
  // ── State Streams ──────────────────────────────────────────
  private readonly _users$ = new BehaviorSubject<User[]>(SEED_USERS);
  private readonly _searchQuery$ = new BehaviorSubject<string>('');
  private readonly _roleFilter$ = new BehaviorSubject<UserRole | 'All'>('All');
  private readonly _currentPage$ = new BehaviorSubject<number>(1);
  private readonly _isLoading$ = new BehaviorSubject<boolean>(false);

  readonly pageSize = 5;

  // ── Public Observables ─────────────────────────────────────
  readonly users$ = this._users$.asObservable();
  readonly searchQuery$ = this._searchQuery$.asObservable();
  readonly roleFilter$ = this._roleFilter$.asObservable();
  readonly currentPage$ = this._currentPage$.asObservable();
  readonly isLoading$ = this._isLoading$.asObservable();

  readonly filteredUsers$: Observable<User[]> = combineLatest([
    this._users$,
    this._searchQuery$,
    this._roleFilter$,
  ]).pipe(
    map(([users, query, roleFilter]) => {
      let filtered = users;

      if (query.trim()) {
        const q = query.toLowerCase().trim();
        filtered = filtered.filter(
          (u) =>
            u.name.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q) ||
            u.role.toLowerCase().includes(q)
        );
      }

      if (roleFilter !== 'All') {
        filtered = filtered.filter((u) => u.role === roleFilter);
      }

      return filtered;
    })
  );

  readonly paginatedUsers$: Observable<PaginatedUsers> = combineLatest([
    this.filteredUsers$,
    this._currentPage$,
  ]).pipe(
    map(([users, page]) => {
      const total = users.length;
      const totalPages = Math.max(1, Math.ceil(total / this.pageSize));
      const safePage = Math.min(page, totalPages);
      const start = (safePage - 1) * this.pageSize;
      const end = start + this.pageSize;
      return {
        users: users.slice(start, end),
        total,
        page: safePage,
        pageSize: this.pageSize,
        totalPages,
      };
    })
  );

  readonly roleDistribution$: Observable<RoleDistribution> =
    this._users$.pipe(
      map((users) => ({
        Admin: users.filter((u) => u.role === 'Admin').length,
        Editor: users.filter((u) => u.role === 'Editor').length,
        Viewer: users.filter((u) => u.role === 'Viewer').length,
      }))
    );

  readonly totalUsers$ = this._users$.pipe(map((u) => u.length));

  // ── Mutations ──────────────────────────────────────────────
  addUser(data: UserFormData): void {
    const current = this._users$.getValue();
    const newUser: User = {
      id: this.generateId(),
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      role: data.role,
      createdAt: new Date(),
      avatarColor: this.randomAvatarColor(),
    };
    this._users$.next([newUser, ...current]);
    this._currentPage$.next(1); // reset to page 1 after add
  }

  deleteUser(id: string): void {
    const updated = this._users$.getValue().filter((u) => u.id !== id);
    this._users$.next(updated);
  }

  setSearchQuery(query: string): void {
    this._searchQuery$.next(query);
    this._currentPage$.next(1);
  }

  setRoleFilter(role: UserRole | 'All'): void {
    this._roleFilter$.next(role);
    this._currentPage$.next(1);
  }

  setPage(page: number): void {
    this._currentPage$.next(page);
  }

  emailExists(email: string, excludeId?: string): boolean {
    return this._users$.getValue().some(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() && u.id !== excludeId
    );
  }

  // ── Helpers ────────────────────────────────────────────────
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }

  private randomAvatarColor(): string {
    return AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
  }
}
