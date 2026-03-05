
import { User, Course, SubscriptionStatus, Enrollment } from './types';

export const INITIAL_USERS: User[] = [
  {
    id: '1',
    fullName: 'Azizbek Fayziyev',
    email: 'azizbek@example.com',
    phone: '+998 90 123 45 67',
    role: 'ADMIN',
    createdAt: '2024-01-10',
    twoFactorEnabled: true,
    subscription: {
      id: 'sub1',
      planName: 'Premium Business',
      startDate: '2024-01-10',
      endDate: '2026-02-01',
      status: SubscriptionStatus.ACTIVE,
      price: 1500000
    }
  },
  {
    id: '2',
    fullName: 'Anvar Toshov',
    email: 'anvar@test.uz',
    phone: '+998 93 444 55 66',
    role: 'USER',
    createdAt: '2024-05-15',
    twoFactorEnabled: false,
    subscription: {
      id: 'sub2',
      planName: 'Basic Monthly',
      startDate: '2025-01-28',
      endDate: '2025-02-05', // Expiring soon logic
      status: SubscriptionStatus.EXPIRING_SOON,
      price: 200000
    }
  },
  {
    id: '3',
    fullName: 'Malika Karimova',
    email: 'malika@edu.uz',
    phone: '+998 97 777 88 99',
    role: 'USER',
    createdAt: '2024-12-01',
    twoFactorEnabled: false,
    subscription: {
      id: 'sub3',
      planName: 'Annual Pro',
      startDate: '2024-12-01',
      endDate: '2025-02-04', // Also expiring soon
      status: SubscriptionStatus.EXPIRING_SOON,
      price: 1200000
    }
  }
];

export const INITIAL_COURSES: Course[] = [
  { id: 'c1', title: 'Fullstack Web Development', type: 'ONLINE', price: 2500000, instructor: 'Shokir Alimov' },
  { id: 'c2', title: 'Data Science & AI', type: 'ONLINE', price: 3000000, instructor: 'Dilshod Berdiyev' },
  { id: 'c3', title: 'English IELTS Intensive', type: 'OFFLINE', price: 1500000, instructor: 'Sevara Azimova' },
  { id: 'c4', title: 'Project Management Foundation', type: 'OFFLINE', price: 1800000, instructor: 'Rustam Karimov' }
];

export const INITIAL_ENROLLMENTS: Enrollment[] = [
  { id: 'e1', userId: '2', courseId: 'c1', userName: 'Anvar Toshov', courseTitle: 'Fullstack Web Development', courseType: 'ONLINE', enrollmentDate: '2025-01-15' },
  { id: 'e2', userId: '3', courseId: 'c3', userName: 'Malika Karimova', courseTitle: 'English IELTS Intensive', courseType: 'OFFLINE', enrollmentDate: '2025-01-20' }
];
