import { Country } from '@/constants/countries';
import i18n from '@/localization/i18n';

export interface PhoneValidationResult {
  isValid: boolean;
  message: string;
  formattedNumber?: string;
}

/**
 * Validates phone number with Indian mobile number rules
 * - Exactly 10 digits required
 * - Must start with 6, 7, 8, or 9 (as per Indian mobile number guidelines)
 */
export const validatePhoneNumber = (phone: string, country: Country): PhoneValidationResult => {
  // Remove all non-digits
  const digits = phone.replace(/\D/g, '');
  const t = i18n.t;
  
  // Basic validation
  if (digits.length === 0) {
    return {
      isValid: false,
      message: t('phoneValidation.enterPhoneNumber'),
    };
  }

  // For Indian numbers, apply strict validation
  if (country.code === 'IN') {
    // Must be exactly 10 digits
    if (digits.length < 10) {
      const diff = 10 - digits.length;
      return {
        isValid: false,
        message: t('phoneValidation.mustBeTenDigits'),
      };
    }

    if (digits.length > 10) {
      return {
        isValid: false,
        message: t('phoneValidation.exactlyTenDigits'),
      };
    }

    // Must start with 6, 7, 8, or 9
    const firstDigit = digits.charAt(0);
    if (!['6', '7', '8', '9'].includes(firstDigit)) {
      return {
        isValid: false,
        message: t('phoneValidation.enterValidNumber'),
      };
    }

    return {
      isValid: true,
      message: '',
      formattedNumber: `${country.dialCode}${digits}`,
    };
  }

  // For other countries, use generic validation (7-15 digits)
  const minLength = 7;
  const maxLength = 15;
  
  let isValid = false;
  let message = '';

  if (digits.length < minLength) {
    const diff = minLength - digits.length;
    message = diff === 1 
      ? t('phoneValidation.enterMoreDigitSingular', { diff })
      : t('phoneValidation.enterMoreDigitsPlural', { diff });
    isValid = false;
  } else if (digits.length > maxLength) {
    message = t('phoneValidation.phoneTooLong', { maxLength });
    isValid = false;
  } else {
    isValid = true;
    message = '';
  }

  return {
    isValid,
    message,
    formattedNumber: isValid ? `${country.dialCode}${digits}` : undefined,
  };
};

/**
 * Formats phone number with country-specific rules
 * For India: XXXXX XXXXX format with 10 digit limit
 * For others: Generic formatting with space separation
 */
export const formatPhoneNumber = (text: string, country: Country): string => {
  // Remove all non-digits
  const digits = text.replace(/\D/g, '');
  
  // For Indian numbers, limit to 10 digits and use specific formatting
  if (country.code === 'IN') {
    const limitedDigits = digits.slice(0, 10); // Limit to exactly 10 digits
    
    // Format as XXXXX XXXXX
    if (limitedDigits.length <= 5) {
      return limitedDigits;
    } else {
      return `${limitedDigits.slice(0, 5)} ${limitedDigits.slice(5)}`;
    }
  }
  
  // For other countries, use generic formatting
  const limitedDigits = digits.slice(0, 15);
  
  if (limitedDigits.length <= 3) {
    return limitedDigits;
  } else if (limitedDigits.length <= 6) {
    return `${limitedDigits.slice(0, 3)} ${limitedDigits.slice(3)}`;
  } else if (limitedDigits.length <= 10) {
    return `${limitedDigits.slice(0, 3)} ${limitedDigits.slice(3, 6)} ${limitedDigits.slice(6)}`;
  } else {
    return `${limitedDigits.slice(0, 3)} ${limitedDigits.slice(3, 6)} ${limitedDigits.slice(6, 10)} ${limitedDigits.slice(10)}`;
  }
};

/**
 * Get placeholder text for phone input based on country
 */
export const getPhoneNumberPlaceholder = (country: Country): string => {
  if (country.code === 'IN') {
    return '98765 43210';
  }
  return i18n.t('phoneValidation.placeholder');
};
