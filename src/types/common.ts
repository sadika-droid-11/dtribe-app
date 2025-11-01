import { ImageRequireSource } from 'react-native';
import { User } from './user';

// App State Types
export interface AppState {
  isAuthenticated: boolean;
  user: User | null;
  isLoading: boolean;
  theme: 'light' | 'dark' | 'system';
  language: string;
  hasCompletedOnboarding: boolean;
  needsAccountSetup?: boolean; // For users with inactive account status
  needsGetStarted?: boolean; // For users who just completed account creation
}

// Onboarding Types
export interface OnboardingSlide {
  id: string;
  title: string;
  description: string;
  image: ImageRequireSource;
  backgroundColor: string;
}

// Location Types
export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
  city?: string;
  country?: string;
  postalCode?: string;
}

// Generic Loading State
export interface LoadingState {
  isLoading: boolean;
  error?: string | null;
}

// Generic Pagination
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

// Generic List Response
export interface ListResponse<T> {
  items: T[];
  pagination: Pagination;
}

// Generic ID Type
export type ID = string | number;

// Generic Timestamp
export interface Timestamps {
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

// Generic Entity
export interface BaseEntity extends Timestamps {
  id: ID;
}

// File Upload Types
export interface FileUpload {
  uri: string;
  type: string;
  name: string;
  size?: number;
}

// Generic Form State
export interface FormState<T> {
  values: T;
  errors: Partial<Record<keyof T, string>>;
  touched: Partial<Record<keyof T, boolean>>;
  isSubmitting: boolean;
  isValid: boolean;
}
