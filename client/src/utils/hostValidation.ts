import {
  INDIAN_MOBILE_REGEX,
  INDIAN_PIN_REGEX,
  type ValidationErrors,
} from './authValidation';

export interface HostOnboardingFormValues {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pinCode: string;
  acceptedTerms: boolean;
}

export function validateHostOnboardingForm(
  values: HostOnboardingFormValues
): ValidationErrors<keyof HostOnboardingFormValues> {
  const errors: ValidationErrors<keyof HostOnboardingFormValues> = {};

  if (values.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters';
  } else if (values.fullName.trim().length > 80) {
    errors.fullName = 'Full name must be at most 80 characters';
  }

  const compactPhone = values.phone.replace(/[\s\-()]/g, '');
  if (!compactPhone || !INDIAN_MOBILE_REGEX.test(compactPhone)) {
    errors.phone =
      'Enter a valid 10-digit Indian mobile number (+91 9876543210)';
  }

  if (values.addressLine.trim().length < 5) {
    errors.addressLine = 'Address must be at least 5 characters';
  } else if (values.addressLine.trim().length > 200) {
    errors.addressLine = 'Address must be at most 200 characters';
  }

  if (values.city.trim().length < 2) {
    errors.city = 'City must be at least 2 characters';
  }

  if (values.state.trim().length < 2) {
    errors.state = 'State must be at least 2 characters';
  }

  if (!INDIAN_PIN_REGEX.test(values.pinCode.trim())) {
    errors.pinCode = 'Enter a valid 6-digit Indian PIN code';
  }

  if (!values.acceptedTerms) {
    errors.acceptedTerms = 'You must agree to the host terms to continue';
  }

  return errors;
}
