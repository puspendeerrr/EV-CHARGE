import {
  BookingStatus,
  type Charger,
  type ConnectorType,
  type PricingType,
  type Prisma,
} from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/appError';
import { requireOnboardedHost } from '../host/host.service';
import type {
  CreateChargerInput,
  ListChargersQuery,
  UpdateChargerInput,
} from './charger.schema';

export interface SafeCharger {
  id: string;
  hostProfileId: string;
  hostUserId?: string;
  hostName?: string;
  title: string;
  description: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  latitude: number | null;
  longitude: number | null;
  connectorType: ConnectorType;
  chargerPowerKw: number;
  pricingType: PricingType;
  price: number;
  isAvailable: boolean;
  isModeratedHidden?: boolean;
  moderationReason?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

type ChargerWithHostName = Charger & {
  hostProfile?: { fullName: string; userId?: string };
};

export function toSafeCharger(charger: ChargerWithHostName): SafeCharger {
  return {
    id: charger.id,
    hostProfileId: charger.hostProfileId,
    ...(charger.hostProfile?.userId
      ? { hostUserId: charger.hostProfile.userId }
      : {}),
    ...(charger.hostProfile ? { hostName: charger.hostProfile.fullName } : {}),
    title: charger.title,
    description: charger.description,
    address: charger.address,
    city: charger.city,
    state: charger.state,
    pinCode: charger.pinCode,
    latitude: charger.latitude,
    longitude: charger.longitude,
    connectorType: charger.connectorType,
    chargerPowerKw: charger.chargerPowerKw,
    pricingType: charger.pricingType,
    price: Number(charger.price),
    isAvailable: charger.isAvailable,
    isModeratedHidden: charger.isModeratedHidden,
    moderationReason: charger.moderationReason,
    createdAt: charger.createdAt,
    updatedAt: charger.updatedAt,
  };
}

export async function createCharger(
  userId: string,
  input: CreateChargerInput
): Promise<SafeCharger> {
  const { hostProfile } = await requireOnboardedHost(userId);

  const charger = await prisma.charger.create({
    data: {
      hostProfileId: hostProfile.id,
      title: input.title,
      description: input.description,
      address: input.address,
      city: input.city,
      state: input.state,
      pinCode: input.pinCode,
      latitude: input.latitude ?? null,
      longitude: input.longitude ?? null,
      connectorType: input.connectorType,
      chargerPowerKw: input.chargerPowerKw,
      pricingType: input.pricingType,
      price: Number(input.price.toFixed(2)),
      isAvailable: input.isAvailable,
    },
    include: {
      hostProfile: {
        select: { fullName: true },
      },
    },
  });

  return toSafeCharger(charger);
}

export interface PublicChargersListResult {
  chargers: SafeCharger[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export async function listPublicAvailableChargers(
  query: ListChargersQuery
): Promise<PublicChargersListResult> {
  const andConditions: Prisma.ChargerWhereInput[] = [
    { isAvailable: true },
    { isModeratedHidden: false },
    { hostProfile: { user: { isActive: true, isSuspended: false } } },
  ];

  if (query.search) {
    andConditions.push({
      OR: [
        { title: { contains: query.search, mode: 'insensitive' } },
        { address: { contains: query.search, mode: 'insensitive' } },
        { city: { contains: query.search, mode: 'insensitive' } },
        { pinCode: { contains: query.search, mode: 'insensitive' } },
      ],
    });
  }

  if (query.city) {
    andConditions.push({
      city: { contains: query.city, mode: 'insensitive' },
    });
  }

  if (query.state) {
    andConditions.push({
      state: { contains: query.state, mode: 'insensitive' },
    });
  }

  if (query.pinCode) {
    andConditions.push({ pinCode: query.pinCode });
  }

  if (query.connectorType) {
    andConditions.push({ connectorType: query.connectorType });
  }

  if (query.pricingType) {
    andConditions.push({ pricingType: query.pricingType });
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    andConditions.push({
      price: {
        ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
        ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
      },
    });
  }

  if (query.minPower !== undefined || query.maxPower !== undefined) {
    andConditions.push({
      chargerPowerKw: {
        ...(query.minPower !== undefined ? { gte: query.minPower } : {}),
        ...(query.maxPower !== undefined ? { lte: query.maxPower } : {}),
      },
    });
  }

  const where: Prisma.ChargerWhereInput = { AND: andConditions };
  const effectiveSortOrder =
    query.sortOrder ?? (query.sortBy === 'newest' ? 'desc' : 'asc');

  let orderBy: Prisma.ChargerOrderByWithRelationInput[];
  switch (query.sortBy) {
    case 'price':
      orderBy = [{ price: effectiveSortOrder }, { createdAt: 'desc' }];
      break;
    case 'power':
      orderBy = [
        { chargerPowerKw: effectiveSortOrder },
        { createdAt: 'desc' },
      ];
      break;
    case 'newest':
    default:
      orderBy = [{ createdAt: effectiveSortOrder }];
      break;
  }

  const skip = (query.page - 1) * query.limit;

  const [total, chargers] = await prisma.$transaction([
    prisma.charger.count({ where }),
    prisma.charger.findMany({
      where,
      orderBy,
      skip,
      take: query.limit,
      include: {
        hostProfile: {
          select: { fullName: true },
        },
      },
    }),
  ]);

  const totalPages = total === 0 ? 0 : Math.ceil(total / query.limit);

  return {
    chargers: chargers.map(toSafeCharger),
    pagination: {
      total,
      page: query.page,
      limit: query.limit,
      totalPages,
    },
  };
}

export async function getPublicChargerById(
  chargerId: string
): Promise<SafeCharger> {
  const charger = await prisma.charger.findUnique({
    where: { id: chargerId },
    include: {
      hostProfile: {
        select: {
          fullName: true,
          userId: true,
          user: { select: { isActive: true, isSuspended: true } },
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

  return toSafeCharger(charger);
}

export async function listHostChargers(userId: string): Promise<SafeCharger[]> {
  const { hostProfile } = await requireOnboardedHost(userId);

  const chargers = await prisma.charger.findMany({
    where: { hostProfileId: hostProfile.id },
    orderBy: { createdAt: 'desc' },
    include: {
      hostProfile: {
        select: { fullName: true },
      },
    },
  });

  return chargers.map(toSafeCharger);
}

export async function getOwnedCharger(userId: string, chargerId: string) {
  const { hostProfile } = await requireOnboardedHost(userId);

  const charger = await prisma.charger.findUnique({
    where: { id: chargerId },
  });

  if (!charger) {
    throw new AppError('Charger not found', 404, 'CHARGER_NOT_FOUND');
  }

  if (charger.hostProfileId !== hostProfile.id) {
    throw new AppError(
      'You do not have permission to modify this charger',
      403,
      'FORBIDDEN'
    );
  }

  return charger;
}

export async function updateOwnedCharger(
  userId: string,
  chargerId: string,
  input: UpdateChargerInput
): Promise<SafeCharger> {
  await getOwnedCharger(userId, chargerId);

  const updated = await prisma.charger.update({
    where: { id: chargerId },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined
        ? { description: input.description }
        : {}),
      ...(input.address !== undefined ? { address: input.address } : {}),
      ...(input.city !== undefined ? { city: input.city } : {}),
      ...(input.state !== undefined ? { state: input.state } : {}),
      ...(input.pinCode !== undefined ? { pinCode: input.pinCode } : {}),
      ...(input.latitude !== undefined ? { latitude: input.latitude } : {}),
      ...(input.longitude !== undefined ? { longitude: input.longitude } : {}),
      ...(input.connectorType !== undefined
        ? { connectorType: input.connectorType }
        : {}),
      ...(input.chargerPowerKw !== undefined
        ? { chargerPowerKw: input.chargerPowerKw }
        : {}),
      ...(input.pricingType !== undefined
        ? { pricingType: input.pricingType }
        : {}),
      ...(input.price !== undefined
        ? { price: Number(input.price.toFixed(2)) }
        : {}),
      ...(input.isAvailable !== undefined
        ? { isAvailable: input.isAvailable }
        : {}),
    },
    include: {
      hostProfile: {
        select: { fullName: true },
      },
    },
  });

  return toSafeCharger(updated);
}

export async function deleteOwnedCharger(
  userId: string,
  chargerId: string
): Promise<void> {
  await getOwnedCharger(userId, chargerId);

  const activeBookingsCount = await prisma.booking.count({
    where: {
      chargerId,
      status: {
        in: [BookingStatus.PENDING, BookingStatus.CONFIRMED],
      },
    },
  });

  if (activeBookingsCount > 0) {
    throw new AppError(
      'Cannot delete charger with pending or confirmed bookings. Mark it unavailable or resolve active bookings first.',
      409,
      'CHARGER_HAS_ACTIVE_BOOKINGS'
    );
  }

  await prisma.charger.delete({
    where: { id: chargerId },
  });
}
