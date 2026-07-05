export type UserRole = 'customer' | 'partner' | 'admin';
export type MembershipLevel = 'bronze' | 'silver' | 'gold' | 'platinum';
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type NotificationType = 'info' | 'booking' | 'membership' | 'promo';

export interface User {
  id: string;
  email: string;
  password?: string;
  name: string;
  phone: string;
  role: UserRole;
  avatar: string;
  balance: number;
  points: number;
  membershipLevel: MembershipLevel;
  referralCode: string;
  referredBy?: string;
  isSuspended: boolean;
  isMember?: boolean;
  isSubscribed?: boolean;
  subscriptionType?: 'regular' | 'premium';
}

export interface OperationalHour {
  day: string;
  open: string;
  close: string;
  isOpen: boolean;
}

export interface Barbershop {
  id: string;
  name: string;
  logo: string;
  banner: string;
  gallery: string[];
  address: string;
  latitude: number;
  longitude: number;
  description: string;
  facilities: string[];
  operationalHours: OperationalHour[];
  rating: number;
  reviewCount: number;
  partnerId: string;
  isVerified: boolean;
}

export interface Capster {
  id: string;
  barbershopId: string;
  name: string;
  avatar: string;
  rating: number;
  specialty: string;
  isAvailable: boolean;
}

export interface Service {
  id: string;
  barbershopId: string;
  name: string;
  category: string;
  price: number;
  duration: number; // in minutes
  description: string;
  image: string;
}

export interface Booking {
  id: string;
  bookingCode: string;
  queueNumber: string;
  customerId: string;
  customerName: string;
  barbershopId: string;
  barbershopName: string;
  serviceId: string;
  serviceName: string;
  servicePrice: number;
  capsterId: string;
  capsterName: string;
  date: string;
  time: string;
  status: BookingStatus;
  rating?: number;
  review?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  barbershopId: string;
  customerName: string;
  customerAvatar: string;
  rating: number;
  comment: string;
  date: string;
  serviceName: string;
}

export interface Voucher {
  id: string;
  barbershopId: string | 'global';
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minPurchase: number;
  maxDiscount?: number;
  expiryDate: string;
  isMemberOnly: boolean;
}

export interface Promo {
  id: string;
  barbershopId: string | 'global';
  title: string;
  description: string;
  image: string;
  code: string;
  discount: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  date: string;
  isRead: boolean;
  type: NotificationType;
}

export interface Referral {
  id: string;
  referrerId: string;
  refereeId: string;
  refereeName: string;
  code: string;
  status: 'pending' | 'completed';
  rewardType: 'points' | 'voucher' | 'cashback';
  rewardValue: number;
  date: string;
}

export interface AppBanner {
  id: string;
  title: string;
  image: string;
  link?: string;
  active: boolean;
}
