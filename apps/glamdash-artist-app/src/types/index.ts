export interface User {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
}

// From prisma schema
export type BookingStatus =
  | 'PENDING'
  | 'ASSIGNED'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'EN_ROUTE'
  | 'ARRIVED'
  | 'COMPLETED'
  | 'CANCELLED';

export interface Booking {
  id: string;
  userId: string;
  artistId?: string | null;
  status: BookingStatus;
  userLatitude: number;
  userLongitude: number;
  user: User;
  createdAt: string;
  updatedAt: string;
}