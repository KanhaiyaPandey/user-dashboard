# UserHub — Angular 14+ User Dashboard

A production-quality Angular 14+ User Dashboard featuring lazy loading, RxJS state management, Chart.js integration, and a polished UI.

---

## ✨ Features

| Feature | Implementation |
|---|---|
| User Table | Responsive, paginated, sortable with search |
| Role Distribution Chart | Doughnut chart via **lazy-loaded Chart.js** |
| Add User Modal | **Lazy-loaded** standalone component with reactive form |
| State Management | `BehaviorSubject` in `UserService` — no NgRx needed |
| Real-time Updates | Table & chart update instantly on every add/delete |
| Search & Filter | Live search + role filter with pagination reset |
| Pagination | 5 users per page with page indicator |
| Delete with Confirm | Modal confirmation before removal |
| Toast Notifications | Dismissible success/error toasts |
| Loading Skeletons | Shimmer animation while data loads |
| Responsive Design | Mobile-first, collapses sidebar on small screens |

---

## 📁 Folder Structure

```
src/
├── app/
│   ├── app.component.ts          # Root component
│   ├── app.config.ts             # Application providers (standalone)
│   ├── app.routes.ts             # Route definitions with lazy loading
│   │
│   ├── core/
│   │   ├── models/
│   │   │   └── user.model.ts     # User, UserRole, UserFormData types
│   │   └── services/
│   │       ├── user.service.ts   # BehaviorSubject state + business logic
│   │       └── toast.service.ts  # Signal-based toast notifications
│   │
│   ├── shared/
│   │   ├── components/
│   │   │   ├── loading-spinner/  # Reusable spinner
│   │   │   └── toast-container/  # Toast host
│   │   └── pipes/
│   │       └── initials.pipe.ts  # "John Doe" → "JD"
│   │
│   └── features/
│       └── dashboard/            # Lazy-loaded feature module
│           ├── dashboard.component.ts       # Shell / stat cards
│           └── components/
│               ├── sidebar/               # Navigation sidebar
│               ├── stat-card/             # Metric cards
│               ├── user-table/            # Table + search + pagination
│               ├── role-chart/            # Chart.js doughnut (lazy)
│               └── user-form/             # Modal form (lazy via dynamic import)
│
├── styles.scss                   # Tailwind + global CSS variables
├── index.html                    # Google Fonts loaded here
├── main.ts                       # bootstrapApplication entry
└── polyfills.ts                  # Zone.js
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** ≥ 16 (v18 LTS recommended)
- **npm** ≥ 8

### Install & Run

```bash
# 1. Navigate into the project
cd user-dashboard

# 2. Install dependencies
npm install

# 3. Start the dev server
npm start
```

Open your browser at **http://localhost:4200**

### Build for Production

```bash
npm run build
```

Output lands in `dist/user-dashboard/`.

---

## 🏗️ Architecture Decisions

### Standalone Components (Angular 14+)
All components use `standalone: true` — no `NgModule` boilerplate. Each component declares its own imports.

### Lazy Loading — Two Levels

**Route-level** (in `app.routes.ts`):
```typescript
{
  path: 'dashboard',
  loadComponent: () => import('./features/dashboard/dashboard.component')
    .then(m => m.DashboardComponent),
}
```

**Component-level** — `UserFormComponent` is loaded on demand when "Add User" is clicked:
```typescript
async openAddUserModal(): Promise<void> {
  const { UserFormComponent } = await import('./components/user-form/user-form.component');
  this.modalRef = this.vcr.createComponent(UserFormComponent);
}
```

**Chart.js** is also loaded lazily inside `RoleChartComponent.ngAfterViewInit()`:
```typescript
const { Chart, ArcElement, DoughnutController } = await import('chart.js');
```

### RxJS State Management
`UserService` exposes:
- `users$` — raw `BehaviorSubject`
- `filteredUsers$` — derived via `combineLatest` with search + role filter
- `paginatedUsers$` — slice of filtered results
- `roleDistribution$` — count per role for the chart

All derived streams auto-update via `combineLatest` — no manual subscriptions needed downstream.

### TypeScript Strict Mode
`tsconfig.json` enables:
- `strict: true`
- `noImplicitReturns`
- `strictTemplates`
- `strictInjectionParameters`

---

## 🎨 Design System

| Token | Value |
|---|---|
| `--color-dark` | `#383838` |
| `--color-navy` | `#1c4980` |
| `--height-input` | `48px` (buttons + inputs) |
| Font Display | Syne (headings) |
| Font Body | DM Sans |
| Font Mono | JetBrains Mono (emails, badges) |

---

## 🧪 Key Validations (UserFormComponent)

| Field | Rules |
|---|---|
| Name | Required · min 2 · max 60 · letters/spaces/hyphens only |
| Email | Required · valid format · **async duplicate check** |
| Role | Required (Admin / Editor / Viewer) |

---

## 📦 Dependencies

| Package | Purpose |
|---|---|
| `@angular/core` | Framework |
| `chart.js` | Doughnut chart |
| `tailwindcss` | Utility CSS |
| `rxjs` | Reactive state |

No UI component library — everything is custom.
