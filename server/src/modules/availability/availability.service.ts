import crypto from 'crypto';
import { DayOfWeek } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/appError';
import { getOwnedCharger } from '../chargers/charger.service';
import {
  AVAILABILITY_TIMEZONE,
  DAYS_OF_WEEK,
  timeToMinutes,
  type CreateAvailabilityExceptionInput,
  type PutWeeklyAvailabilityInput,
} from './availability.schema';

export interface AvailabilitySlotDto {
  id?: string;
  startTime: string;
  endTime: string;
}

export interface WeeklyDayScheduleDto {
  dayOfWeek: DayOfWeek;
  isEnabled: boolean;
  slots: AvailabilitySlotDto[];
}

export interface AvailabilityExceptionDto {
  id: string;
  date: string;
  isAvailable: boolean;
  reason: string | null;
  slots: AvailabilitySlotDto[];
}

export interface EffectiveDateScheduleDto {
  date: string;
  dayOfWeek: DayOfWeek;
  timezone: string;
  source: 'EXCEPTION' | 'WEEKLY';
  isAvailable: boolean;
  reason: string | null;
  slots: AvailabilitySlotDto[];
}

export interface ChargerAvailabilityDto {
  chargerId: string;
  chargerIsAvailable: boolean;
  timezone: string;
  weeklySchedule: WeeklyDayScheduleDto[];
  exceptions: AvailabilityExceptionDto[];
  effectiveSchedule: EffectiveDateScheduleDto;
}

const JS_DAY_TO_ENUM: Record<number, DayOfWeek> = {
  0: DayOfWeek.SUNDAY,
  1: DayOfWeek.MONDAY,
  2: DayOfWeek.TUESDAY,
  3: DayOfWeek.WEDNESDAY,
  4: DayOfWeek.THURSDAY,
  5: DayOfWeek.FRIDAY,
  6: DayOfWeek.SATURDAY,
};

export function getCurrentIstDateAndMinutes(): {
  date: string;
  minutes: number;
} {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: AVAILABILITY_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());

  const get = (type: string) =>
    parts.find((p) => p.type === type)?.value ?? '00';
  const year = get('year');
  const month = get('month');
  const day = get('day');
  const rawHour = Number(get('hour'));
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number(get('minute'));

  return {
    date: `${year}-${month}-${day}`,
    minutes: hour * 60 + minute,
  };
}

export function getCurrentIstDateString(): string {
  return getCurrentIstDateAndMinutes().date;
}

export function getDayOfWeekFromDateString(dateStr: string): DayOfWeek {
  const [year, month, day] = dateStr.split('-').map(Number);
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  return JS_DAY_TO_ENUM[utcDate.getUTCDay()];
}

export function resolveEffectiveScheduleForDate(
  weeklySchedule: WeeklyDayScheduleDto[],
  exceptions: AvailabilityExceptionDto[],
  dateStr: string
): EffectiveDateScheduleDto {
  const dayOfWeek = getDayOfWeekFromDateString(dateStr);
  const matchingException = exceptions.find((ex) => ex.date === dateStr);

  if (matchingException) {
    return {
      date: dateStr,
      dayOfWeek,
      timezone: AVAILABILITY_TIMEZONE,
      source: 'EXCEPTION',
      isAvailable: matchingException.isAvailable,
      reason: matchingException.reason,
      slots: matchingException.isAvailable ? matchingException.slots : [],
    };
  }

  const matchingDay = weeklySchedule.find((d) => d.dayOfWeek === dayOfWeek);
  const isOpen = Boolean(matchingDay?.isEnabled && matchingDay.slots.length > 0);

  return {
    date: dateStr,
    dayOfWeek,
    timezone: AVAILABILITY_TIMEZONE,
    source: 'WEEKLY',
    isAvailable: isOpen,
    reason: null,
    slots: isOpen && matchingDay ? matchingDay.slots : [],
  };
}

function sortSlots<T extends { startTime: string }>(slots: T[]): T[] {
  return [...slots].sort(
    (a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
  );
}

export function normalizeWeeklySchedule(
  weeklyDays: {
    dayOfWeek: DayOfWeek;
    isEnabled: boolean;
    slots: { id: string; startTime: string; endTime: string }[];
  }[]
): WeeklyDayScheduleDto[] {
  const dayMap = new Map(weeklyDays.map((d) => [d.dayOfWeek, d]));

  return DAYS_OF_WEEK.map((dayOfWeek) => {
    const existing = dayMap.get(dayOfWeek);
    if (!existing) {
      return {
        dayOfWeek,
        isEnabled: false,
        slots: [],
      };
    }
    return {
      dayOfWeek: existing.dayOfWeek,
      isEnabled: existing.isEnabled,
      slots: sortSlots(existing.slots).map((s) => ({
        id: s.id,
        startTime: s.startTime,
        endTime: s.endTime,
      })),
    };
  });
}

export function normalizeAvailabilityExceptions(
  availabilityExceptions: {
    id: string;
    date: string;
    isAvailable: boolean;
    reason: string | null;
    slots: { id: string; startTime: string; endTime: string }[];
  }[]
): AvailabilityExceptionDto[] {
  return availabilityExceptions.map((ex) => ({
    id: ex.id,
    date: ex.date,
    isAvailable: ex.isAvailable,
    reason: ex.reason,
    slots: sortSlots(ex.slots).map((s) => ({
      id: s.id,
      startTime: s.startTime,
      endTime: s.endTime,
    })),
  }));
}

export async function getChargerAvailability(
  chargerId: string,
  dateQuery?: string
): Promise<ChargerAvailabilityDto> {
  const charger = await prisma.charger.findUnique({
    where: { id: chargerId },
    select: {
      id: true,
      isAvailable: true,
      isModeratedHidden: true,
      hostProfile: {
        select: {
          user: {
            select: { isActive: true, isSuspended: true },
          },
        },
      },
      weeklyDays: {
        include: {
          slots: true,
        },
      },
      availabilityExceptions: {
        orderBy: { date: 'asc' },
        include: {
          slots: true,
        },
      },
    },
  });

  if (
    !charger ||
    charger.isModeratedHidden ||
    !charger.hostProfile.user.isActive ||
    charger.hostProfile.user.isSuspended
  ) {
    throw new AppError('Charger not found', 404, 'CHARGER_NOT_FOUND');
  }

  const weeklySchedule = normalizeWeeklySchedule(charger.weeklyDays);
  const exceptions = normalizeAvailabilityExceptions(
    charger.availabilityExceptions
  );

  const targetDate = dateQuery ?? getCurrentIstDateString();
  const effectiveSchedule = resolveEffectiveScheduleForDate(
    weeklySchedule,
    exceptions,
    targetDate
  );

  return {
    chargerId: charger.id,
    chargerIsAvailable: charger.isAvailable,
    timezone: AVAILABILITY_TIMEZONE,
    weeklySchedule,
    exceptions,
    effectiveSchedule,
  };
}

export async function replaceWeeklyAvailability(
  userId: string,
  chargerId: string,
  input: PutWeeklyAvailabilityInput
): Promise<ChargerAvailabilityDto> {
  await getOwnedCharger(userId, chargerId);

  const dayRows: {
    id: string;
    chargerId: string;
    dayOfWeek: DayOfWeek;
    isEnabled: boolean;
  }[] = [];

  const slotRows: {
    weeklyDayId: string;
    startTime: string;
    endTime: string;
  }[] = [];

  for (const day of input.weeklySchedule) {
    const weeklyDayId = crypto.randomUUID();
    dayRows.push({
      id: weeklyDayId,
      chargerId,
      dayOfWeek: day.dayOfWeek,
      isEnabled: day.isEnabled,
    });

    const sortedSlots = sortSlots(day.slots);
    for (const slot of sortedSlots) {
      slotRows.push({
        weeklyDayId,
        startTime: slot.startTime,
        endTime: slot.endTime,
      });
    }
  }

  await prisma.$transaction(
    async (tx) => {
      await tx.chargerWeeklyDay.deleteMany({
        where: { chargerId },
      });

      if (dayRows.length > 0) {
        await tx.chargerWeeklyDay.createMany({
          data: dayRows,
        });
      }

      if (slotRows.length > 0) {
        await tx.chargerWeeklySlot.createMany({
          data: slotRows,
        });
      }
    },
    {
      maxWait: 10000,
      timeout: 20000,
    }
  );

  return getChargerAvailability(chargerId);
}

export async function createAvailabilityException(
  userId: string,
  chargerId: string,
  input: CreateAvailabilityExceptionInput
): Promise<AvailabilityExceptionDto> {
  await getOwnedCharger(userId, chargerId);

  const existing = await prisma.chargerAvailabilityException.findUnique({
    where: {
      chargerId_date: {
        chargerId,
        date: input.date,
      },
    },
    select: { id: true },
  });

  if (existing) {
    throw new AppError(
      `An availability exception already exists for ${input.date}`,
      409,
      'EXCEPTION_ALREADY_EXISTS'
    );
  }

  const sortedSlots = sortSlots(input.slots);

  const created = await prisma.chargerAvailabilityException.create({
    data: {
      chargerId,
      date: input.date,
      isAvailable: input.isAvailable,
      reason: input.reason ?? null,
      slots:
        input.isAvailable && sortedSlots.length > 0
          ? {
              create: sortedSlots.map((slot) => ({
                startTime: slot.startTime,
                endTime: slot.endTime,
              })),
            }
          : undefined,
    },
    include: {
      slots: true,
    },
  });

  return {
    id: created.id,
    date: created.date,
    isAvailable: created.isAvailable,
    reason: created.reason,
    slots: sortSlots(created.slots).map((s) => ({
      id: s.id,
      startTime: s.startTime,
      endTime: s.endTime,
    })),
  };
}

export async function deleteAvailabilityException(
  userId: string,
  chargerId: string,
  exceptionId: string
): Promise<void> {
  await getOwnedCharger(userId, chargerId);

  const existing = await prisma.chargerAvailabilityException.findFirst({
    where: {
      id: exceptionId,
      chargerId,
    },
    select: { id: true },
  });

  if (!existing) {
    throw new AppError(
      'Availability exception not found',
      404,
      'EXCEPTION_NOT_FOUND'
    );
  }

  await prisma.chargerAvailabilityException.delete({
    where: { id: exceptionId },
  });
}
