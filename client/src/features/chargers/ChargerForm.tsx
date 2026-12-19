import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Alert } from '../../components/ui/Alert';
import { Button, buttonVariants } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Textarea } from '../../components/ui/Textarea';
import { ApiClientError } from '../../services/api';
import {
  CONNECTOR_OPTIONS,
  PRICING_OPTIONS,
  type ConnectorType,
  type CreateChargerPayload,
  type PricingType,
} from '../../types/charger';
import type { ValidationErrors } from '../../utils/authValidation';
import {
  validateChargerForm,
  type ChargerFormValues,
} from '../../utils/chargerValidation';

interface ChargerFormProps {
  initialValues?: Partial<ChargerFormValues>;
  submitLabel: string;
  cancelTo: string;
  onSubmit: (payload: CreateChargerPayload) => Promise<void>;
}

export function ChargerForm({
  initialValues,
  submitLabel,
  cancelTo,
  onSubmit,
}: ChargerFormProps) {
  const [values, setValues] = useState<ChargerFormValues>({
    title: initialValues?.title ?? '',
    description: initialValues?.description ?? '',
    address: initialValues?.address ?? '',
    city: initialValues?.city ?? '',
    state: initialValues?.state ?? '',
    pinCode: initialValues?.pinCode ?? '',
    latitude: initialValues?.latitude ?? '',
    longitude: initialValues?.longitude ?? '',
    connectorType: initialValues?.connectorType ?? 'TYPE_2_AC',
    chargerPowerKw: initialValues?.chargerPowerKw ?? '',
    pricingType: initialValues?.pricingType ?? 'PER_KWH',
    price: initialValues?.price ?? '',
    isAvailable: initialValues?.isAvailable ?? true,
  });

  const [fieldErrors, setFieldErrors] = useState<
    ValidationErrors<keyof ChargerFormValues>
  >({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    const errors = validateChargerForm(values);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    const trimmedLat = values.latitude.trim();
    const trimmedLng = values.longitude.trim();

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: values.title.trim(),
        description: values.description.trim(),
        address: values.address.trim(),
        city: values.city.trim(),
        state: values.state.trim(),
        pinCode: values.pinCode.trim(),
        latitude: trimmedLat ? Number(trimmedLat) : null,
        longitude: trimmedLng ? Number(trimmedLng) : null,
        connectorType: values.connectorType,
        chargerPowerKw: Number(values.chargerPowerKw),
        pricingType: values.pricingType,
        price: Number(values.price),
        isAvailable: values.isAvailable,
      });
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.details) {
          const nextErrors: ValidationErrors<keyof ChargerFormValues> = {};
          for (const [key, messages] of Object.entries(error.details)) {
            if (messages && messages.length > 0) {
              nextErrors[key as keyof ChargerFormValues] = messages[0];
            }
          }
          setFieldErrors(nextErrors);
        }
        setServerError(error.message);
      } else {
        setServerError('Unable to save charger listing. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {serverError ? <Alert variant="error">{serverError}</Alert> : null}

      <Input
        label="Charger title"
        name="title"
        type="text"
        placeholder="Home Type 2 AC Wallbox — Indiranagar"
        value={values.title}
        onChange={(e) =>
          setValues((prev) => ({ ...prev, title: e.target.value }))
        }
        error={fieldErrors.title}
        required
      />

      <Textarea
        id="charger-description"
        label="Description"
        name="description"
        rows={3}
        placeholder="Covered parking bay with dedicated 7.4 kW charger, accessible 7 AM to 10 PM."
        value={values.description}
        onChange={(e) =>
          setValues((prev) => ({ ...prev, description: e.target.value }))
        }
        error={fieldErrors.description}
        required
      />

      <Input
        label="Address"
        name="address"
        type="text"
        placeholder="12, 100 Feet Road, Indiranagar"
        value={values.address}
        onChange={(e) =>
          setValues((prev) => ({ ...prev, address: e.target.value }))
        }
        error={fieldErrors.address}
        required
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Input
          label="City"
          name="city"
          type="text"
          placeholder="Bengaluru"
          value={values.city}
          onChange={(e) =>
            setValues((prev) => ({ ...prev, city: e.target.value }))
          }
          error={fieldErrors.city}
          required
        />

        <Input
          label="State"
          name="state"
          type="text"
          placeholder="Karnataka"
          value={values.state}
          onChange={(e) =>
            setValues((prev) => ({ ...prev, state: e.target.value }))
          }
          error={fieldErrors.state}
          required
        />

        <Input
          label="PIN code"
          name="pinCode"
          type="text"
          inputMode="numeric"
          maxLength={6}
          placeholder="560038"
          value={values.pinCode}
          onChange={(e) =>
            setValues((prev) => ({ ...prev, pinCode: e.target.value }))
          }
          error={fieldErrors.pinCode}
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          id="connectorType"
          label="Connector type"
          name="connectorType"
          value={values.connectorType}
          onChange={(e) =>
            setValues((prev) => ({
              ...prev,
              connectorType: e.target.value as ConnectorType,
            }))
          }
          error={fieldErrors.connectorType}
        >
          {CONNECTOR_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>

        <Input
          label="Charger power (kW)"
          name="chargerPowerKw"
          type="number"
          step="0.1"
          min="0.1"
          placeholder="7.4"
          value={values.chargerPowerKw}
          onChange={(e) =>
            setValues((prev) => ({ ...prev, chargerPowerKw: e.target.value }))
          }
          error={fieldErrors.chargerPowerKw}
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          id="pricingType"
          label="Pricing unit"
          name="pricingType"
          value={values.pricingType}
          onChange={(e) =>
            setValues((prev) => ({
              ...prev,
              pricingType: e.target.value as PricingType,
            }))
          }
          error={fieldErrors.pricingType}
        >
          {PRICING_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>

        <Input
          label="Price (INR ₹)"
          name="price"
          type="number"
          step="0.01"
          min="1"
          placeholder="18"
          value={values.price}
          onChange={(e) =>
            setValues((prev) => ({ ...prev, price: e.target.value }))
          }
          error={fieldErrors.price}
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Latitude (optional)"
          name="latitude"
          type="number"
          step="any"
          placeholder="12.9784"
          value={values.latitude}
          onChange={(e) =>
            setValues((prev) => ({ ...prev, latitude: e.target.value }))
          }
          error={fieldErrors.latitude}
        />

        <Input
          label="Longitude (optional)"
          name="longitude"
          type="number"
          step="any"
          placeholder="77.6408"
          value={values.longitude}
          onChange={(e) =>
            setValues((prev) => ({ ...prev, longitude: e.target.value }))
          }
          error={fieldErrors.longitude}
        />
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
        <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-800">
          <input
            type="checkbox"
            name="isAvailable"
            checked={values.isAvailable}
            onChange={(e) =>
              setValues((prev) => ({ ...prev, isAvailable: e.target.checked }))
            }
            className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
          />
          <span>List this charger as currently available for drivers</span>
        </label>
      </div>

      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
        <Link
          to={cancelTo}
          className={buttonVariants({ variant: 'outline', size: 'md' })}
        >
          Cancel
        </Link>
        <Button type="submit" isLoading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
