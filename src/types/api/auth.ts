import { ApiResponse } from './api';

// OTP Generation Types
export interface OTPGenerationData {
  mobileNumber: string;
  randomOTP: number;
}

export type OTPGenerationResponse = ApiResponse<OTPGenerationData>;

// OTP Verification Types
export interface OTPVerificationRequest {
  mobileNumber: string;
  otp: number;
}

export interface UserData {
  userID: string;
  fullName: string;
  userName: string;
  mobileNumber: string;
  email: string | null;
  socialLinks: string | null;
  website: string | null;
  age: number;
  dob: string;
  gender: string;
  language: string | null;
  cityLocationID: string;
  latitude: number;
  longitude: number;
  isNotification: boolean;
  accountStatus: string;
  radiuosKM: number;
  userImageURL: string | null;
  userCoverImageURL: string | null;
  aboutMe: string | null;
}

export interface OTPVerificationSuccessData {
  token: string;
  user: UserData;
}

export interface OTPVerificationErrorData {
  // No additional data for error case
}

export type OTPVerificationResponse = ApiResponse<OTPVerificationSuccessData | OTPVerificationErrorData | null>;

// Authentication State Types
export interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  token?: string;
  refreshToken?: string;
  tokenExpiry?: Date;
}

// Login Types
export interface LoginCredentials {
  phoneNumber: string;
  otp: string;
}

export interface LoginResult {
  token: string;
  refreshToken: string;
  user: {
    id: string;
    phoneNumber: string;
    isProfileComplete: boolean;
  };
}

export type LoginResponse = ApiResponse<LoginResult>;
