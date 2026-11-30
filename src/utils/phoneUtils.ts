/**
 * ============================================================================
 * Phone Number Validation & Formatting Utilities for TVM Yatri
 * ============================================================================
 * Standardizes 10-digit Indian mobile numbers and landlines with STD code
 * to +91XXXXXXXXXX format and builds tel: links and WhatsApp deep links.
 * ============================================================================
 */

export interface PhoneValidationResult {
  isValid: boolean;
  formatted: string;
  error?: string;
  isMobile?: boolean;
}

/**
 * Validates either a 10-digit Indian mobile number (starts with 6-9, stored +91XXXXXXXXXX)
 * or a landline with STD code (e.g. 04175-228300, stored +914175228300).
 * Accepts formats like:
 * - 9876543210 (mobile)
 * - 04175-228300 / 04175228300 (landline with STD code)
 * - +91 98765 43210
 * - +914175228300
 */
export function validateAndFormatIndianPhone(input: string): PhoneValidationResult {
  if (!input || !input.trim()) {
    return {
      isValid: false,
      formatted: '',
      error: 'Phone number is required.'
    };
  }

  // Extract all digits
  let digits = input.replace(/\D/g, '');

  // Strip international country code 91 if 12+ digits
  if (digits.length >= 12 && digits.startsWith('91')) {
    digits = digits.substring(2);
  }

  // Strip leading trunk prefix 0 (STD code or mobile prefix)
  if (digits.startsWith('0')) {
    digits = digits.replace(/^0+/, '');
  }

  if (digits.length !== 10) {
    return {
      isValid: false,
      formatted: '',
      error: 'Please enter a valid 10-digit Indian mobile number (starts with 6-9) or landline with STD code (e.g. 04175-228300).'
    };
  }

  const isMobile = /^[6-9]/.test(digits);

  return {
    isValid: true,
    formatted: `+91${digits}`,
    isMobile
  };
}

/**
 * Validates an optional phone number (mobile or landline with STD code).
 * If empty or whitespace, it is valid and returns empty string.
 */
export function validateAndFormatOptionalPhone(input?: string): PhoneValidationResult {
  if (!input || !input.trim()) {
    return {
      isValid: true,
      formatted: ''
    };
  }
  return validateAndFormatIndianPhone(input);
}

/**
 * Validates an optional WhatsApp number.
 * WhatsApp MUST be an Indian mobile number starting with 6, 7, 8, or 9.
 * If empty or whitespace, it is valid and returns empty string.
 */
export function validateAndFormatOptionalWhatsApp(input?: string): PhoneValidationResult {
  if (!input || !input.trim()) {
    return {
      isValid: true,
      formatted: ''
    };
  }

  const result = validateAndFormatIndianPhone(input);
  if (!result.isValid) {
    return result;
  }

  // WhatsApp must strictly be a mobile (starts with 6-9)
  const digits = result.formatted.replace(/^\+91/, '');
  if (!/^[6-9]/.test(digits)) {
    return {
      isValid: false,
      formatted: '',
      error: 'WhatsApp number must be an Indian mobile number starting with 6, 7, 8, or 9 (landlines not supported for WhatsApp).'
    };
  }

  return {
    isValid: true,
    formatted: result.formatted,
    isMobile: true
  };
}

/**
 * Generates a clean tel: URI for direct calling.
 */
export function buildTelLink(phone?: string): string {
  if (!phone) return 'tel:';
  // Strip spaces, dashes, parentheses but keep leading + if present
  const cleaned = phone.trim().replace(/[^\d+]/g, '');
  return `tel:${cleaned}`;
}

/**
 * Generates a WhatsApp wa.me link with a pre-filled enquiry message.
 * wa.me requires country code without '+' or special symbols: e.g. 91XXXXXXXXXX
 */
export function buildWhatsAppLink(number?: string, hotelOrListingName?: string, customMessage?: string): string {
  if (!number) return '';

  // Extract all digits
  let digits = number.replace(/\D/g, '');

  // If 10 digits without country code, prepend 91
  if (digits.length === 10) {
    digits = `91${digits}`;
  } else if (digits.length === 12 && digits.startsWith('91')) {
    // Already in 91XXXXXXXXXX format
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = `91${digits.substring(1)}`;
  }

  let message = customMessage;
  if (!message) {
    const propertyName = hotelOrListingName ? ` at ${hotelOrListingName}` : '';
    message = `Namaste, I found your property on TVM Yatri. Do you have rooms available${propertyName} for my travel dates?`;
  } else {
    message = message.replace(/\[Date\]/g, 'my travel dates');
  }

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Pretty formats a +91XXXXXXXXXX number for user-friendly UI display:
 * - Mobile: +91 98765 43210
 * - Tiruvannamalai Landline: 04175-228300
 * - Other Landline: +91 44 2456 7890
 */
export function formatPhoneDisplay(number?: string): string {
  if (!number) return '';
  const digits = number.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    const d = digits.substring(2);
    // Tiruvannamalai STD code 04175
    if (d.startsWith('4175')) {
      return `04175-${d.substring(4)}`;
    }
    // Mobile numbers start with 6, 7, 8, 9
    if (/^[6-9]/.test(d)) {
      return `+91 ${d.substring(0, 5)} ${d.substring(5)}`;
    }
    // Other landline with 2-digit STD code (e.g. 044, 080, 011)
    if (/^[1-5]/.test(d)) {
      return `+91 ${d.substring(0, 4)} ${d.substring(4)}`;
    }
    return `+91 ${d.substring(0, 5)} ${d.substring(5)}`;
  }
  if (digits.length === 10) {
    if (digits.startsWith('4175')) {
      return `04175-${digits.substring(4)}`;
    }
    if (/^[6-9]/.test(digits)) {
      return `+91 ${digits.substring(0, 5)} ${digits.substring(5)}`;
    }
    return `+91 ${digits.substring(0, 4)} ${digits.substring(4)}`;
  }
  return number;
}

