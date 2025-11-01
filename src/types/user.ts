// User Entity Types
export interface User {
  id: string;
  phoneNumber: string;
  name?: string;
  email?: string;
  avatar?: string;
  createdAt: Date;
  isProfileComplete: boolean;
  lastLoginAt?: Date;
  preferences?: UserPreferences;
}

// User Preferences
export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  language: string;
  notifications: NotificationPreferences;
  privacy: PrivacySettings;
}

// Notification Preferences
export interface NotificationPreferences {
  pushNotifications: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
  marketingEmails: boolean;
}

// Privacy Settings
export interface PrivacySettings {
  profileVisibility: 'public' | 'private' | 'friends';
  allowLocationTracking: boolean;
  allowDataCollection: boolean;
}

// User Profile Update Types
export interface UserProfileUpdate {
  name?: string;
  email?: string;
  avatar?: string;
  preferences?: Partial<UserPreferences>;
}

// User Creation Types
export interface CreateUserData {
  phoneNumber: string;
  name: string;
  email?: string;
  avatar?: string;
}

// User Authentication Types
export interface AuthenticatedUser extends User {
  token: string;
  refreshToken: string;
}
