import type { ConnectorType, PricingType } from '../types/charger';
import { INDIAN_PIN_REGEX, type ValidationErrors } from './authValidation';

export interface ChargerFormValues {
  title: string;
  description: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  latitude: string;
  longitude: string;
  connectorType: ConnectorType;
  chargerPowerKw: string;
  pricingType: PricingType;
  price: string;
  isAvailable: boolean;
}

export function validateChargerForm(
  values: ChargerFormValues
): ValidationErrors<keyof ChargerFormValues> {
  const errors: ValidationErrors<keyof ChargerFormValues> = {};

  if (values.title.trim().length < 3) {
    errors.title = 'Title must be at least 3 characters';
  } else if (values.title.trim().length > 120) {
    errors.title = 'Title must be at most 120 characters';
  }

  if (values.description.trim().length < 10) {
    errors.description = 'Description must be at least 10 characters';
  } else if (values.description.trim().length > 1000) {
    errors.description = 'Description must be at most 1000 characters';
  }

  if (values.address.trim().length < 5) {
    errors.address = 'Address must be at least 5 characters';
  } else if (values.address.trim().length > 200) {
    errors.address = 'Address must be at most 200 characters';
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

  const trimmedLat = values.latitude.trim();
  if (trimmedLat) {
    const latNum = Number(trimmedLat);
    if (!Number.isFinite(latNum) || latNum < -90 || latNum > 90) {
      errors.latitude = 'Latitude must be between -90 and 90';
    }
  }

  const trimmedLng = values.longitude.trim();
  if (trimmedLng) {
    const lngNum = Number(trimmedLng);
    if (!Number.isFinite(lngNum) || lngNum < -180 || lngNum > 180) {
      errors.longitude = 'Longitude must be between -180 and 180';
    }
  }

  const power = Number(values.chargerPowerKw);
  if (!values.chargerPowerKw.trim() || !Number.isFinite(power) || power <= 0) {
    errors.chargerPowerKw = 'Charger power must be greater than 0 kW';
  } else if (power > 500) {
    errors.chargerPowerKw = 'Charger power must be at most 500 kW';
  }

  const price = Number(values.price);
  if (!values.price.trim() || !Number.isFinite(price) || price <= 0) {
    errors.price = 'Price must be greater than 0';
  } else if (price > 100000) {
    errors.price = 'Price must be at most ₹1,00,000';
  }

  return errors;
}
