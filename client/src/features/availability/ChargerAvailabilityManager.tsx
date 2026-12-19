import { useEffect, useState, type FormEvent } from 'react';
import { CalendarOff, Clock, Plus, Trash2 } from 'lucide-react';
import { Alert } from '../../components/ui/Alert';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../context/AuthContext';
import { ApiClientError } from '../../services/api';
import {
  createAvailabilityException,
  deleteAvailabilityException,
  fetchChargerAvailability,
  saveWeeklyAvailability,
} from '../../services/availability.service';
import {
  DAY_LABELS,
  DAYS_OF_WEEK,
  type AvailabilityException,
  type AvailabilitySlot,
  type DayOfWeek,
  type WeeklyDaySchedule,
} from '../../types/availability';
import {
  validateExceptionForm,
  validateWeeklySchedule,
  type ExceptionFormErrors,
} from '../../utils/availabilityValidation';

interface ChargerAvailabilityManagerProps {
  chargerId: string;
}

function buildDefaultSchedule(): WeeklyDaySchedule[] {
  return DAYS_OF_WEEK.map((dayOfWeek) => ({
    dayOfWeek,
    isEnabled: false,
    slots: [],
  }));
}

export function ChargerAvailabilityManager({
  chargerId,
}: ChargerAvailabilityManagerProps) {
  const { authorizedRequest } = useAuth();

  const [weeklySchedule, setWeeklySchedule] = useState<WeeklyDaySchedule[]>(
    buildDefaultSchedule
  );
  const [exceptions, setExceptions] = useState<AvailabilityException[]>([]);
  const [timezone, setTimezone] = useState('Asia/Kolkata');

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [dayErrors, setDayErrors] = useState<Partial<Record<DayOfWeek, string>>>(
    {}
  );
  const [weeklySaveError, setWeeklySaveError] = useState<string | null>(null);
  const [weeklySaveSuccess, setWeeklySaveSuccess] = useState<string | null>(
    null
  );
  const [isSavingWeekly, setIsSavingWeekly] = useState(false);

  const [exDate, setExDate] = useState('');
  const [exIsAvailable, setExIsAvailable] = useState(false);
  const [exReason, setExReason] = useState('');
  const [exSlots, setExSlots] = useState<AvailabilitySlot[]>([
    { startTime: '09:00', endTime: '18:00' },
  ]);
  const [exErrors, setExErrors] = useState<ExceptionFormErrors>({});
  const [exSubmitError, setExSubmitError] = useState<string | null>(null);
  const [exSuccess, setExSuccess] = useState<string | null>(null);
  const [isSavingException, setIsSavingException] = useState(false);
  const [deletingExceptionId, setDeletingExceptionId] = useState<string | null>(
    null
  );

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setLoadError(null);

    fetchChargerAvailability(chargerId)
      .then((data) => {
        if (!active) return;
        setWeeklySchedule(data.weeklySchedule);
        setExceptions(data.exceptions);
        setTimezone(data.timezone);
      })
      .catch((err) => {
        if (active) {
          setLoadError(
            err instanceof ApiClientError
              ? err.message
              : 'Unable to load availability schedule.'
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [chargerId]);

  function toggleDay(dayOfWeek: DayOfWeek, enabled: boolean) {
    setWeeklySaveSuccess(null);
    setWeeklySchedule((prev) =>
      prev.map((day) => {
        if (day.dayOfWeek !== dayOfWeek) return day;
        return {
          ...day,
          isEnabled: enabled,
          slots:
            enabled && day.slots.length === 0
              ? [{ startTime: '09:00', endTime: '18:00' }]
              : day.slots,
        };
      })
    );
  }

  function addDaySlot(dayOfWeek: DayOfWeek) {
    setWeeklySaveSuccess(null);
    setWeeklySchedule((prev) =>
      prev.map((day) =>
        day.dayOfWeek === dayOfWeek
          ? {
              ...day,
              isEnabled: true,
              slots: [...day.slots, { startTime: '18:00', endTime: '21:00' }],
            }
          : day
      )
    );
  }

  function updateDaySlot(
    dayOfWeek: DayOfWeek,
    index: number,
    field: 'startTime' | 'endTime',
    value: string
  ) {
    setWeeklySaveSuccess(null);
    setWeeklySchedule((prev) =>
      prev.map((day) => {
        if (day.dayOfWeek !== dayOfWeek) return day;
        const nextSlots = day.slots.map((slot, idx) =>
          idx === index ? { ...slot, [field]: value } : slot
        );
        return { ...day, slots: nextSlots };
      })
    );
  }

  function removeDaySlot(dayOfWeek: DayOfWeek, index: number) {
    setWeeklySaveSuccess(null);
    setWeeklySchedule((prev) =>
      prev.map((day) => {
        if (day.dayOfWeek !== dayOfWeek) return day;
        const nextSlots = day.slots.filter((_, idx) => idx !== index);
        return {
          ...day,
          slots: nextSlots,
          isEnabled: nextSlots.length === 0 ? false : day.isEnabled,
        };
      })
    );
  }

  async function handleSaveWeekly(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setWeeklySaveError(null);
    setWeeklySaveSuccess(null);

    const validationErrors = validateWeeklySchedule(weeklySchedule);
    setDayErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSavingWeekly(true);
    try {
      const updated = await saveWeeklyAvailability(
        authorizedRequest,
        chargerId,
        {
          weeklySchedule: weeklySchedule.map((day) => ({
            dayOfWeek: day.dayOfWeek,
            isEnabled: day.isEnabled,
            slots: day.slots.map((slot) => ({
              startTime: slot.startTime,
              endTime: slot.endTime,
            })),
          })),
        }
      );
      setWeeklySchedule(updated.weeklySchedule);
      setExceptions(updated.exceptions);
      setWeeklySaveSuccess('Weekly availability schedule saved.');
    } catch (err) {
      setWeeklySaveError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to save weekly availability schedule.'
      );
    } finally {
      setIsSavingWeekly(false);
    }
  }

  async function handleAddException(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setExSubmitError(null);
    setExSuccess(null);

    const validation = validateExceptionForm({
      date: exDate,
      isAvailable: exIsAvailable,
      reason: exReason,
      slots: exSlots,
    });
    setExErrors(validation);
    if (validation.date || validation.slots) {
      return;
    }

    setIsSavingException(true);
    try {
      const created = await createAvailabilityException(
        authorizedRequest,
        chargerId,
        {
          date: exDate.trim(),
          isAvailable: exIsAvailable,
          ...(exReason.trim() ? { reason: exReason.trim() } : {}),
          ...(exIsAvailable
            ? {
                slots: exSlots.map((slot) => ({
                  startTime: slot.startTime,
                  endTime: slot.endTime,
                })),
              }
            : { slots: [] }),
        }
      );

      setExceptions((prev) =>
        [...prev, created].sort((a, b) => a.date.localeCompare(b.date))
      );
      setExDate('');
      setExReason('');
      setExSuccess(
        exIsAvailable
          ? `Custom schedule saved for ${created.date}.`
          : `Marked ${created.date} unavailable.`
      );
    } catch (err) {
      setExSubmitError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to save date exception.'
      );
    } finally {
      setIsSavingException(false);
    }
  }

  async function handleDeleteException(exceptionId: string) {
    setExSubmitError(null);
    setExSuccess(null);
    setDeletingExceptionId(exceptionId);
    try {
      await deleteAvailabilityException(
        authorizedRequest,
        chargerId,
        exceptionId
      );
      setExceptions((prev) => prev.filter((item) => item.id !== exceptionId));
      setExSuccess('Date exception removed.');
    } catch (err) {
      setExSubmitError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to remove date exception.'
      );
    } finally {
      setDeletingExceptionId(null);
    }
  }

  if (isLoading) {
    return (
      <Card className="text-sm text-slate-600">
        Loading availability settings...
      </Card>
    );
  }

  if (loadError) {
    return <Alert variant="error">{loadError}</Alert>;
  }

  return (
    <div className="space-y-6">
      <Card className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <h2 className="text-base font-semibold text-slate-900">
                Weekly Availability Schedule
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Configure recurring opening and closing hours in 24-hour format (
              {timezone}).
            </p>
          </div>
          <Badge variant="neutral">Timezone: {timezone}</Badge>
        </div>

        {weeklySaveError ? (
          <Alert variant="error">{weeklySaveError}</Alert>
        ) : null}
        {weeklySaveSuccess ? (
          <Alert variant="success">{weeklySaveSuccess}</Alert>
        ) : null}

        <form onSubmit={handleSaveWeekly} className="space-y-4" noValidate>
          <div className="divide-y divide-slate-100">
            {weeklySchedule.map((day) => {
              const dayLabel = DAY_LABELS[day.dayOfWeek];
              const errorMsg = dayErrors[day.dayOfWeek];

              return (
                <div key={day.dayOfWeek} className="space-y-3 py-4 first:pt-0">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-slate-900">
                      <input
                        type="checkbox"
                        aria-label={`Enable ${dayLabel}`}
                        checked={day.isEnabled}
                        onChange={(e) =>
                          toggleDay(day.dayOfWeek, e.target.checked)
                        }
                        className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                      />
                      <span>{dayLabel}</span>
                    </label>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => addDaySlot(day.dayOfWeek)}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Add slot
                    </Button>
                  </div>

                  {!day.isEnabled ? (
                    <p className="text-xs text-slate-500">
                      Disabled — charger will show as unavailable on {dayLabel}
                      s unless overridden by a custom date schedule.
                    </p>
                  ) : (
                    <div className="space-y-2 pl-0 sm:pl-7">
                      {day.slots.map((slot, index) => (
                        <div
                          key={`${day.dayOfWeek}-${index}`}
                          className="flex flex-wrap items-center gap-2"
                        >
                          <input
                            type="time"
                            aria-label={`${dayLabel} slot ${index + 1} start time`}
                            value={slot.startTime}
                            onChange={(e) =>
                              updateDaySlot(
                                day.dayOfWeek,
                                index,
                                'startTime',
                                e.target.value
                              )
                            }
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                          />
                          <span className="text-xs text-slate-500">to</span>
                          <input
                            type="time"
                            aria-label={`${dayLabel} slot ${index + 1} end time`}
                            value={slot.endTime}
                            onChange={(e) =>
                              updateDaySlot(
                                day.dayOfWeek,
                                index,
                                'endTime',
                                e.target.value
                              )
                            }
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            aria-label={`Remove ${dayLabel} slot ${index + 1}`}
                            className="text-red-700 hover:bg-red-50"
                            onClick={() => removeDaySlot(day.dayOfWeek, index)}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Remove
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  {errorMsg ? (
                    <p className="text-xs text-red-600 sm:pl-7" role="alert">
                      {errorMsg}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>

          <div className="flex justify-end border-t border-slate-100 pt-4">
            <Button type="submit" isLoading={isSavingWeekly}>
              Save Changes
            </Button>
          </div>
        </form>
      </Card>

      <Card className="space-y-5">
        <div className="space-y-0.5 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <CalendarOff
              className="h-4 w-4 text-emerald-700"
              aria-hidden="true"
            />
            <h2 className="text-base font-semibold text-slate-900">
              Date-Specific Availability & Blocked Dates
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Override the weekly schedule for a specific calendar date (
            {timezone}).
          </p>
        </div>

        {exSubmitError ? <Alert variant="error">{exSubmitError}</Alert> : null}
        {exSuccess ? <Alert variant="success">{exSuccess}</Alert> : null}

        <form onSubmit={handleAddException} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Date"
              name="exceptionDate"
              type="date"
              value={exDate}
              onChange={(e) => setExDate(e.target.value)}
              error={exErrors.date}
              required
            />

            <div className="space-y-1.5">
              <label
                htmlFor="exception-mode"
                className="block text-sm font-medium text-slate-800"
              >
                Availability mode
              </label>
              <select
                id="exception-mode"
                value={exIsAvailable ? 'CUSTOM' : 'BLOCKED'}
                onChange={(e) => setExIsAvailable(e.target.value === 'CUSTOM')}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100"
              >
                <option value="BLOCKED">Mark date unavailable (Blocked)</option>
                <option value="CUSTOM">Set custom hours for this date</option>
              </select>
            </div>
          </div>

          <Input
            label="Reason / note (optional)"
            name="exceptionReason"
            type="text"
            placeholder="e.g. Society electrical maintenance or Festival extended hours"
            value={exReason}
            onChange={(e) => setExReason(e.target.value)}
          />

          {exIsAvailable ? (
            <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Custom Hours
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setExSlots((prev) => [
                      ...prev,
                      { startTime: '18:00', endTime: '21:00' },
                    ])
                  }
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add slot
                </Button>
              </div>

              {exSlots.map((slot, idx) => (
                <div
                  key={`ex-slot-${idx}`}
                  className="flex flex-wrap items-center gap-2"
                >
                  <input
                    type="time"
                    aria-label={`Custom date slot ${idx + 1} start time`}
                    value={slot.startTime}
                    onChange={(e) =>
                      setExSlots((prev) =>
                        prev.map((s, i) =>
                          i === idx ? { ...s, startTime: e.target.value } : s
                        )
                      )
                    }
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900"
                  />
                  <span className="text-xs text-slate-500">to</span>
                  <input
                    type="time"
                    aria-label={`Custom date slot ${idx + 1} end time`}
                    value={slot.endTime}
                    onChange={(e) =>
                      setExSlots((prev) =>
                        prev.map((s, i) =>
                          i === idx ? { ...s, endTime: e.target.value } : s
                        )
                      )
                    }
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900"
                  />
                  {exSlots.length > 1 ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-red-700 hover:bg-red-50"
                      onClick={() =>
                        setExSlots((prev) => prev.filter((_, i) => i !== idx))
                      }
                    >
                      Remove
                    </Button>
                  ) : null}
                </div>
              ))}

              {exErrors.slots ? (
                <p className="text-xs text-red-600" role="alert">
                  {exErrors.slots}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="flex justify-end">
            <Button type="submit" isLoading={isSavingException}>
              {exIsAvailable ? 'Save Custom Date Schedule' : 'Block Date'}
            </Button>
          </div>
        </form>

        <div className="space-y-3 border-t border-slate-100 pt-4">
          <h3 className="text-sm font-semibold text-slate-900">
            Configured Date Exceptions ({exceptions.length})
          </h3>

          {exceptions.length === 0 ? (
            <p className="text-xs text-slate-500">
              No blocked dates or custom date schedules configured.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {exceptions.map((ex) => (
                <div
                  key={ex.id}
                  className="flex flex-col justify-between gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-slate-900">
                        {ex.date}
                      </span>
                      <Badge variant={ex.isAvailable ? 'success' : 'error'}>
                        {ex.isAvailable ? 'Custom Hours' : 'Unavailable'}
                      </Badge>
                    </div>
                    {ex.isAvailable && ex.slots.length > 0 ? (
                      <p className="text-xs text-slate-700">
                        Hours:{' '}
                        {ex.slots
                          .map((s) => `${s.startTime}–${s.endTime}`)
                          .join(', ')}
                      </p>
                    ) : null}
                    {ex.reason ? (
                      <p className="text-xs text-slate-500">{ex.reason}</p>
                    ) : null}
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="border-red-200 text-red-700 hover:bg-red-50"
                    isLoading={deletingExceptionId === ex.id}
                    onClick={() => void handleDeleteException(ex.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
