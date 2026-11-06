/**
 * ============================================================================
 * Phone Number Validation & Formatting Utilities for TVM Yatri
 * ============================================================================
 * Standardizes 10-digit Indian mobile numbers to +91XXXXXXXXXX format
 * and builds tel: links and WhatsApp deep links with prefilled messages.
 * ============================================================================
 */

export interface PhoneValidationResult {
  isValid: boolean;
  formatted: string;
  error?: string;
}

/**
 * Validates a 10-digit Indian mobile number and formats it as +91XXXXXXXXXX.
 * Accepts formats like:
 * - 9876543210
 * - +91 98765 43210
 * - +919876543210
 * - 09876543210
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

  // Strip international country code 91 if 12 digits
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.substring(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    // Strip leading trunk prefix 0 if 11 digits
    digits = digits.substring(1);
  }

  if (digits.length !== 10) {
    return {
      isValid: false,
      formatted: '',
      error: 'Please enter a valid 10-digit Indian mobile number.'
    };
  }

  // Valid Indian mobile numbers start with 6, 7, 8, or 9
  if (!/^[6-9]/.test(digits)) {
    return {
      isValid: false,
      formatted: '',
      error: 'Indian mobile numbers must start with 6, 7, 8, or 9.'
    };
  }

  return {
    isValid: true,
    formatted: `+91${digits}`
  };
}

/**
 * Validates an optional WhatsApp number.
 * If empty or whitespace, it is valid and returns empty string.
 * Otherwise, enforces the 10-digit Indian mobile validation.
 */
export function validateAndFormatOptionalWhatsApp(input: string): PhoneValidationResult {
  if (!input || !input.trim()) {
    return {
      isValid: true,
      formatted: ''
    };
  }
  return validateAndFormatIndianPhone(input);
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
export function buildWhatsAppLink(number?: string, hotelOrListingName?: string): string {
  if (!number) return '#';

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

  const propertyName = hotelOrListingName || 'your property';
  const message = `Hi, I am interested in ${propertyName} via TVM Yatri. Please share availability and tariff details.`;

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Pretty formats a +91XXXXXXXXXX number for user-friendly UI display:
 * +91 98765 43210
 */
export function formatPhoneDisplay(number?: string): string {
  if (!number) return '';
  const digits = number.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    const d = digits.substring(2);
    return `+91 ${d.substring(0, 5)} ${d.substring(5)}`;
  }
  if (digits.length === 10) {
    return `+91 ${digits.substring(0, 5)} ${digits.substring(5)}`;
  }
  return number;
}

