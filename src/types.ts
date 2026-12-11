import type { BookCategory } from './lib/categories';
import type { BangladeshCity } from './lib/locations';

export type { BookCategory, BangladeshCity };

export type UserRole = 'user' | 'admin';

export type DrinkType = 'Cha' | 'Coffee';

export type BeverageType = 'cha' | 'coffee';

export type ChaLanguage = 'bn' | 'en';

export type TeaType = 'Dudh Cha' | 'Lal Cha' | 'Masala Cha' | 'Lebu Cha' | 'Coffee';

export type ChaCardTheme = 'Warm Cream' | 'Terracotta' | 'Espresso';

export type ChaStatus = 'pending' | 'accepted' | 'rejected';

export type BorrowStatus = 'pending_approval' | 'approved' | 'rejected';

export type LocationMode = 'owner_fixed' | 'borrower_suggested';

export type HandoverMethod = 'Meetup & Cha Spot' | 'Area Pickup' | 'Courier / Drop';

export type PreferredTime = 'Morning' | 'Afternoon' | 'Evening';

export type CoverTheme =
  | 'charcoal'
  | 'ivory'
  | 'forest'
  | 'burgundy'
  | 'navy'
  | 'ochre'
  | 'sand'
  | 'lean-startup'
  | 'good-to-great'
  | 'four-hour'
  | 'principles'
  | 'shoe-dog'
  | 'espresso'
  | 'gold-filigree'
  | 'celestial'
  | 'dune'
  | 'storybook'
  | 'compass';

export interface Book {
  id: string;
  title: string;
  author: string;
  publisher?: string;
  category: BookCategory;
  city: BangladeshCity;
  area: string;
  fixedLocation: string;
  image: string;
  coverTheme?: CoverTheme;
  quote?: string;
  previewExcerpt?: string;
  description: string;
  totalCopies: number;
  availableCopies: number;
  addedByName: string;
  addedByEmail: string;
  createdAt: string;
}

export interface ChaOffer {
  offered: boolean;
  beverage?: BeverageType;
  drinkType?: DrinkType;
  language?: ChaLanguage;
  teaType: TeaType;
  message: string;
  cardTheme: ChaCardTheme;
  status: ChaStatus;
}

export interface BorrowRecord {
  id: string;
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
  bookImage: string;
  coverTheme?: CoverTheme;
  city?: BangladeshCity;
  ownerName: string;
  ownerEmail: string;
  userEmail: string;
  userName: string;
  durationDays: number;
  borrowDate: string;
  returnDate: string;
  status: BorrowStatus;
  locationMode: LocationMode;
  ownerFixedLocation: string;
  suggestedLocation?: string;
  finalLocation: string;
  handoverCode: string;
  handoverStatus: 'Pending Approval' | 'Pending Handover' | 'In Hand';
  handoverMethod?: HandoverMethod;
  handoverLocation?: string;
  preferredTime?: PreferredTime;
  remindersSent: {
    twoDaysBefore: boolean;
    oneDayBefore: boolean;
  };
  chaOffer: ChaOffer;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  photoUrl: string;
  phone?: string;
  address?: string;
  provider: 'credentials' | 'google';
  role: UserRole;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
}

export interface AdminStats {
  totalBooks: number;
  totalCopies: number;
  totalAvailableCopies: number;
  activeBorrows: number;
  pendingRequests: number;
  dueSoonOrOverdue: number;
  totalUsers: number;
  acceptedChaTreats: number;
}
