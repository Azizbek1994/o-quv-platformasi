
export enum SubscriptionStatus {
  ACTIVE = 'ACTIVE',
  EXPIRED = 'EXPIRED',
  PENDING = 'PENDING',
  EXPIRING_SOON = 'EXPIRING_SOON'
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: 'ADMIN' | 'USER';
  createdAt: string;
  subscription?: Subscription;
  twoFactorEnabled: boolean;
}

export interface Subscription {
  id: string;
  planName: string;
  startDate: string;
  endDate: string;
  status: SubscriptionStatus;
  price: number;
}

export interface Course {
  id: string;
  title: string;
  type: 'ONLINE' | 'OFFLINE';
  price: number;
  instructor: string;
}

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  userName: string;
  courseTitle: string;
  courseType: 'ONLINE' | 'OFFLINE';
  enrollmentDate: string;
}

export interface AppState {
  users: User[];
  enrollments: Enrollment[];
  courses: Course[];
  currentUser: User | null;
  isAuthenticated: boolean;
  isTwoFactorVerified: boolean;
}
