// Utility functions for the DTribe app

export const formatPhoneNumber = (text: string): string => {
  // Remove all non-digits
  const digits = text.replace(/\D/g, '');
  
  // Limit to 10 digits for Indian numbers
  const limited = digits.slice(0, 10);
  
  // Format as XXXXX XXXXX
  if (limited.length <= 5) {
    return limited;
  } else {
    return `${limited.slice(0, 5)} ${limited.slice(5)}`;
  }
};

export const validateEmail = (email: string): boolean => {
  if (!email) return true; // Email is optional
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhoneNumber = (phone: string): boolean => {
  // Indian phone number validation (exactly 10 digits, starts with 6/7/8/9)
  const digits = phone.replace(/\D/g, '');
  if (digits.length !== 10) return false;
  
  const firstDigit = digits.charAt(0);
  return ['6', '7', '8', '9'].includes(firstDigit);
};

export const getInitials = (name?: string): string => {
  if (!name) return 'U';
  return name
    .split(' ')
    .map(word => word.charAt(0).toUpperCase())
    .join('')
    .slice(0, 2);
};

export const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const delay = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

// Font utilities
export * from './fonts';

// Layout styles utilities
export * from './layoutStyles';

// Safe area utilities
export * from './safeAreaUtils';

// Phone validation utilities
export * from './phoneValidation';

// Location utilities
export * from './locationUtils';

// Test authentication utilities (development only)
export * from './testAuth';

// Toast utilities
export * from './toast';

// Image loader utilities
export * from './imageLoader';
