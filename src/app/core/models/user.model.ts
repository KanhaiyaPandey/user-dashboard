export type UserRole = 'Admin' | 'Editor' | 'Viewer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
  avatarColor: string;
}

export interface UserFormData {
  name: string;
  email: string;
  role: UserRole;
}

export const ROLE_COLORS: Record<UserRole, string> = {
  Admin: '#dc2626',
  Editor: '#d97706',
  Viewer: '#16a34a',
};

export const AVATAR_COLORS = [
  '#1c4980', '#7c3aed', '#db2777', '#dc2626',
  '#d97706', '#16a34a', '#0891b2', '#4f46e5',
];
