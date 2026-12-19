export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const INDIAN_MOBILE_REGEX = /^(?:\+91|91|0)?([6-9]\d{9})$/;
export const INDIAN_PIN_REGEX = /^[1-9]\d{5}$/;

export interface RegisterFormValues {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

export interface LoginFormValues {
  email: string;
  password: string;
}

export type ValidationErrors<T extends string> = Partial<Record<T, string>>;

export function validateRegisterForm(
  values: RegisterFormValues
): ValidationErrors<keyof RegisterFormValues> {
  const errors: ValidationErrors<keyof RegisterFormValues> = {};

  const trimmedName = values.name.trim();
  if (trimmedName.length < 2) {
    errors.name = 'Name must be at least 2 characters';
  } else if (trimmedName.length > 80) {
    errors.name = 'Name must be at most 80 characters';
  }

  const trimmedEmail = values.email.trim();
  if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address';
  }

  const compactPhone = values.phone.replace(/[\s\-()]/g, '');
  if (compactPhone && !INDIAN_MOBILE_REGEX.test(compactPhone)) {
    errors.phone =
      'Enter a valid 10-digit Indian mobile number (e.g. +91 9876543210)';
  }

  if (values.password.length < 8) {
    errors.password = 'Password must be at least 8 characters';
  } else if (
    !/[A-Z]/.test(values.password) ||
    !/[a-z]/.test(values.password) ||
    !/\d/.test(values.password)
  ) {
    errors.password =
      'Include at least one uppercase letter, one lowercase letter, and one number';
  }

  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match';
  }

  return errors;
}

export function validateLoginForm(
  values: LoginFormValues
): ValidationErrors<keyof LoginFormValues> {
  const errors: ValidationErrors<keyof LoginFormValues> = {};

  const trimmedEmail = values.email.trim();
  if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address';
  }

  if (!values.password) {
    errors.password = 'Password is required';
  }

  return errors;
}
