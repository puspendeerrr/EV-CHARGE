import {
  AdminActionType,
  AdminTargetType,
  BookingStatus,
  Role,
  type Prisma,
} from '@prisma/client';
import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/appError';
import { toSafeBooking } from '../bookings/booking.service';
import { computeRatingSummary } from '../reviews/review.service';
import type {
  ListAdminActivityQuery,
  ListAdminBookingsQuery,
  ListAdminChargersQuery,
  ListAdminHostsQuery,
  ListAdminReviewsQuery,
  ListAdminUsersQuery,
  ModerateActionInput,
} from './admin.schema';

const SAFE_ADMIN_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  isHostOnboarded: true,
  isEmailVerified: true,
  isActive: true,
  isSuspended: true,
  suspendedReason: true,
  suspendedAt: true,
  createdAt: true,
} as const;

const PARTICIPANT_SELECT = {
  id: true,
  name: true,
  email: true,
  phone: true,
} as const;

function buildPagination(total: number, page: number, limit: number) {
  const totalPages = total === 0 ? 1 : Math.ceil(total / limit);
  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
  };
}

export async function getAdminDashboardStats() {
  const [
    totalUsers,
    totalCustomers,
    totalHosts,
    suspendedUsers,
    totalChargers,
    availableChargers,
    moderatedHiddenChargers,
    totalBookings,
    pendingBookings,
    confirmedBookings,
    completedBookings,
    cancelledBookings,
    rejectedBookings,
    totalReviews,
    hiddenReviews,
    recentRegistrations,
    recentBookingsRaw,
    recentChargersRaw,
    recentReviewsRaw,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: Role.USER } }),
    prisma.user.count({ where: { isHostOnboarded: true } }),
    prisma.user.count({
      where: { OR: [{ isSuspended: true }, { isActive: false }] },
    }),
    prisma.charger.count(),
    prisma.charger.count({
      where: { isAvailable: true, isModeratedHidden: false },
    }),
    prisma.charger.count({ where: { isModeratedHidden: true } }),
    prisma.booking.count(),
    prisma.booking.count({ where: { status: BookingStatus.PENDING } }),
    prisma.booking.count({ where: { status: BookingStatus.CONFIRMED } }),
    prisma.booking.count({ where: { status: BookingStatus.COMPLETED } }),
    prisma.booking.count({ where: { status: BookingStatus.CANCELLED } }),
    prisma.booking.count({ where: { status: BookingStatus.REJECTED } }),
    prisma.review.count(),
    prisma.review.count({ where: { isHidden: true } }),
    prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: SAFE_ADMIN_USER_SELECT,
    }),
    prisma.booking.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        customer: { select: PARTICIPANT_SELECT },
        host: { select: PARTICIPANT_SELECT },
      },
    }),
    prisma.charger.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        hostProfile: { select: { fullName: true, userId: true } },
      },
    }),
    prisma.review.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        customer: { select: { id: true, name: true } },
        host: { select: { id: true, name: true } },
      },
    }),
  ]);

  const unavailableChargers = totalChargers - availableChargers;

  return {
    stats: {
      totalUsers,
      totalCustomers,
      totalHosts,
      suspendedUsers,
      totalChargers,
      availableChargers,
      unavailableChargers,
      moderatedHiddenChargers,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      completedBookings,
      cancelledBookings,
      rejectedBookings,
      totalReviews,
      hiddenReviews,
    },
    recentRegistrations,
    recentBookings: recentBookingsRaw.map((b) =>
      toSafeBooking(b, { includeExactAddress: true })
    ),
    recentChargers: recentChargersRaw.map((c) => ({
      id: c.id,
      title: c.title,
      city: c.city,
      state: c.state,
      connectorType: c.connectorType,
      chargerPowerKw: c.chargerPowerKw,
      pricingType: c.pricingType,
      price: Number(c.price),
      isAvailable: c.isAvailable,
      isModeratedHidden: c.isModeratedHidden,
      hostName: c.hostProfile.fullName,
      createdAt: c.createdAt,
    })),
    recentReviews: recentReviewsRaw.map((r) => ({
      id: r.id,
      bookingId: r.bookingId,
      chargerId: r.chargerId,
      chargerTitle: r.chargerTitleSnapshot,
      rating: r.rating,
      comment: r.comment,
      isHidden: r.isHidden,
      reviewerName: r.customer.name,
      hostName: r.host.name,
      createdAt: r.createdAt,
    })),
  };
}

export async function listAdminUsers(query: ListAdminUsersQuery) {
  const andConditions: Prisma.UserWhereInput[] = [];

  if (query.search) {
    andConditions.push({
      OR: [
        { name: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
      ],
    });
  }

  if (query.role) {
    andConditions.push({ role: query.role });
  }

  if (query.status === 'active') {
    andConditions.push({ isActive: true, isSuspended: false });
  } else if (query.status === 'suspended') {
    andConditions.push({ OR: [{ isSuspended: true }, { isActive: false }] });
  }

  if (query.registeredFrom || query.registeredTo) {
    andConditions.push({
      createdAt: {
        ...(query.registeredFrom
          ? { gte: new Date(`${query.registeredFrom}T00:00:00.000Z`) }
          : {}),
        ...(query.registeredTo
          ? { lte: new Date(`${query.registeredTo}T23:59:59.999Z`) }
          : {}),
      },
    });
  }

  const where: Prisma.UserWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};
  const skip = (query.page - 1) * query.limit;

  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: query.limit,
      select: {
        ...SAFE_ADMIN_USER_SELECT,
        _count: {
          select: {
            customerBookings: true,
            hostBookings: true,
            customerReviews: true,
          },
        },
      },
    }),
  ]);

  return {
    users,
    pagination: buildPagination(total, query.page, query.limit),
  };
}

export async function getAdminUserDetails(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      ...SAFE_ADMIN_USER_SELECT,
      hostProfile: {
        include: {
          chargers: {
            orderBy: { createdAt: 'desc' },
          },
        },
      },
      customerBookings: {
        orderBy: { createdAt: 'desc' },
        take: 15,
        include: {
          customer: { select: PARTICIPANT_SELECT },
          host: { select: PARTICIPANT_SELECT },
        },
      },
    },
  });

  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isHostOnboarded: user.isHostOnboarded,
      isEmailVerified: user.isEmailVerified,
      isActive: user.isActive,
      isSuspended: user.isSuspended,
      suspendedReason: user.suspendedReason,
      suspendedAt: user.suspendedAt,
      createdAt: user.createdAt,
    },
    hostProfile: user.hostProfile
      ? {
          id: user.hostProfile.id,
          fullName: user.hostProfile.fullName,
          phone: user.hostProfile.phone,
          addressLine: user.hostProfile.addressLine,
          city: user.hostProfile.city,
          state: user.hostProfile.state,
          pinCode: user.hostProfile.pinCode,
          termsAcceptedAt: user.hostProfile.termsAcceptedAt,
        }
      : null,
    chargers:
      user.hostProfile?.chargers.map((c) => ({
        id: c.id,
        title: c.title,
        city: c.city,
        state: c.state,
        connectorType: c.connectorType,
        chargerPowerKw: c.chargerPowerKw,
        pricingType: c.pricingType,
        price: Number(c.price),
        isAvailable: c.isAvailable,
        isModeratedHidden: c.isModeratedHidden,
        moderationReason: c.moderationReason,
        createdAt: c.createdAt,
      })) ?? [],
    bookings:
      user.customerBookings.map((b) =>
        toSafeBooking(b, { includeExactAddress: true })
      ),
  };
}

async function setUserSuspensionState(params: {
  adminId: string;
  targetUserId: string;
  suspend: boolean;
  reason: string;
  targetType: AdminTargetType;
  targetIdForLog: string;
}) {
  return prisma.$transaction(async (tx) => {
    const target = await tx.user.findUnique({
      where: { id: params.targetUserId },
      select: SAFE_ADMIN_USER_SELECT,
    });

    if (!target) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }

    if (params.suspend) {
      if (target.id === params.adminId) {
        throw new AppError(
          'You cannot suspend your own currently logged-in admin account',
          400,
          'CANNOT_SUSPEND_SELF'
        );
      }

      if (target.role === Role.ADMIN) {
        const activeAdminsCount = await tx.user.count({
          where: {
            role: Role.ADMIN,
            isActive: true,
            isSuspended: false,
          },
        });
        if (activeAdminsCount <= 1 && target.isActive && !target.isSuspended) {
          throw new AppError(
            'Cannot suspend the last active admin account',
            400,
            'CANNOT_SUSPEND_LAST_ADMIN'
          );
        }
      }
    }

    const updated = await tx.user.update({
      where: { id: target.id },
      data: params.suspend
        ? {
            isActive: false,
            isSuspended: true,
            suspendedReason: params.reason,
            suspendedAt: new Date(),
          }
        : {
            isActive: true,
            isSuspended: false,
            suspendedReason: null,
            suspendedAt: null,
          },
      select: SAFE_ADMIN_USER_SELECT,
    });

    if (params.suspend) {
      await tx.refreshToken.updateMany({
        where: { userId: target.id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }

    const actionType =
      params.targetType === AdminTargetType.HOST
        ? params.suspend
          ? AdminActionType.HOST_SUSPENDED
          : AdminActionType.HOST_REACTIVATED
        : params.suspend
          ? AdminActionType.USER_SUSPENDED
          : AdminActionType.USER_REACTIVATED;

    await tx.adminAuditLog.create({
      data: {
        adminId: params.adminId,
        actionType,
        targetType: params.targetType,
        targetId: params.targetIdForLog,
        reason: params.reason,
      },
    });

    return updated;
  });
}

export async function suspendUserAccount(
  adminId: string,
  targetUserId: string,
  reason: string
) {
  return setUserSuspensionState({
    adminId,
    targetUserId,
    suspend: true,
    reason,
    targetType: AdminTargetType.USER,
    targetIdForLog: targetUserId,
  });
}

export async function reactivateUserAccount(
  adminId: string,
  targetUserId: string,
  reason?: string
) {
  return setUserSuspensionState({
    adminId,
    targetUserId,
    suspend: false,
    reason: reason?.trim() || 'User account reactivated by administrator',
    targetType: AdminTargetType.USER,
    targetIdForLog: targetUserId,
  });
}

export async function listAdminHosts(query: ListAdminHostsQuery) {
  const andConditions: Prisma.HostProfileWhereInput[] = [];

  if (query.search) {
    andConditions.push({
      OR: [
        { fullName: { contains: query.search, mode: 'insensitive' } },
        { city: { contains: query.search, mode: 'insensitive' } },
        { state: { contains: query.search, mode: 'insensitive' } },
        { user: { email: { contains: query.search, mode: 'insensitive' } } },
      ],
    });
  }

  if (query.status === 'active') {
    andConditions.push({ user: { isActive: true, isSuspended: false } });
  } else if (query.status === 'suspended') {
    andConditions.push({
      user: { OR: [{ isSuspended: true }, { isActive: false }] },
    });
  }

  const where: Prisma.HostProfileWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};
  const skip = (query.page - 1) * query.limit;

  const [total, profiles] = await Promise.all([
    prisma.hostProfile.count({ where }),
    prisma.hostProfile.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: query.limit,
      include: {
        user: {
          select: {
            ...SAFE_ADMIN_USER_SELECT,
            _count: {
              select: { hostBookings: true, hostReviews: true },
            },
          },
        },
        _count: {
          select: { chargers: true },
        },
      },
    }),
  ]);

  const hosts = profiles.map((hp) => ({
    hostProfileId: hp.id,
    userId: hp.userId,
    fullName: hp.fullName,
    email: hp.user.email,
    phone: hp.phone,
    city: hp.city,
    state: hp.state,
    pinCode: hp.pinCode,
    isHostOnboarded: hp.user.isHostOnboarded,
    isActive: hp.user.isActive,
    isSuspended: hp.user.isSuspended,
    suspendedReason: hp.user.suspendedReason,
    chargersCount: hp._count.chargers,
    bookingsCount: hp.user._count.hostBookings,
    reviewsCount: hp.user._count.hostReviews,
    createdAt: hp.createdAt,
  }));

  return {
    hosts,
    pagination: buildPagination(total, query.page, query.limit),
  };
}

export async function getAdminHostDetails(id: string) {
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ id }, { hostProfile: { is: { id } } }],
    },
    select: {
      ...SAFE_ADMIN_USER_SELECT,
      hostProfile: {
        include: {
          chargers: { orderBy: { createdAt: 'desc' } },
        },
      },
      hostBookings: {
        orderBy: { createdAt: 'desc' },
        take: 20,
        include: {
          customer: { select: PARTICIPANT_SELECT },
          host: { select: PARTICIPANT_SELECT },
        },
      },
      hostReviews: {
        orderBy: { createdAt: 'desc' },
        include: {
          customer: { select: { id: true, name: true } },
        },
      },
    },
  });

  if (!user || !user.hostProfile) {
    throw new AppError('Host profile not found', 404, 'HOST_NOT_FOUND');
  }

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isHostOnboarded: user.isHostOnboarded,
      isActive: user.isActive,
      isSuspended: user.isSuspended,
      suspendedReason: user.suspendedReason,
      suspendedAt: user.suspendedAt,
    },
    hostProfile: {
      id: user.hostProfile.id,
      fullName: user.hostProfile.fullName,
      phone: user.hostProfile.phone,
      addressLine: user.hostProfile.addressLine,
      city: user.hostProfile.city,
      state: user.hostProfile.state,
      pinCode: user.hostProfile.pinCode,
      acceptedTerms: user.hostProfile.acceptedTerms,
      termsAcceptedAt: user.hostProfile.termsAcceptedAt,
    },
    chargers: user.hostProfile.chargers.map((c) => ({
      id: c.id,
      title: c.title,
      city: c.city,
      state: c.state,
      pinCode: c.pinCode,
      connectorType: c.connectorType,
      chargerPowerKw: c.chargerPowerKw,
      pricingType: c.pricingType,
      price: Number(c.price),
      isAvailable: c.isAvailable,
      isModeratedHidden: c.isModeratedHidden,
      moderationReason: c.moderationReason,
      createdAt: c.createdAt,
    })),
    bookings: user.hostBookings.map((b) =>
      toSafeBooking(b, { includeExactAddress: true })
    ),
    ratingSummary: computeRatingSummary(user.hostReviews.map((r) => r.rating)),
    reviews: user.hostReviews.map((r) => ({
      id: r.id,
      chargerId: r.chargerId,
      chargerTitle: r.chargerTitleSnapshot,
      rating: r.rating,
      comment: r.comment,
      isHidden: r.isHidden,
      moderationReason: r.moderationReason,
      reviewerName: r.customer.name,
      createdAt: r.createdAt,
    })),
  };
}

export async function suspendHostAccount(
  adminId: string,
  hostIdOrUserId: string,
  reason: string
) {
  const host = await prisma.user.findFirst({
    where: { OR: [{ id: hostIdOrUserId }, { hostProfile: { is: { id: hostIdOrUserId } } }] },
    select: { id: true, isHostOnboarded: true },
  });

  if (!host || !host.isHostOnboarded) {
    throw new AppError('Host not found', 404, 'HOST_NOT_FOUND');
  }

  return setUserSuspensionState({
    adminId,
    targetUserId: host.id,
    suspend: true,
    reason,
    targetType: AdminTargetType.HOST,
    targetIdForLog: host.id,
  });
}

export async function reactivateHostAccount(
  adminId: string,
  hostIdOrUserId: string,
  reason?: string
) {
  const host = await prisma.user.findFirst({
    where: { OR: [{ id: hostIdOrUserId }, { hostProfile: { is: { id: hostIdOrUserId } } }] },
    select: { id: true, isHostOnboarded: true },
  });

  if (!host || !host.isHostOnboarded) {
    throw new AppError('Host not found', 404, 'HOST_NOT_FOUND');
  }

  return setUserSuspensionState({
    adminId,
    targetUserId: host.id,
    suspend: false,
    reason: reason?.trim() || 'Host account reactivated by administrator',
    targetType: AdminTargetType.HOST,
    targetIdForLog: host.id,
  });
}

export async function listAdminChargers(query: ListAdminChargersQuery) {
  const andConditions: Prisma.ChargerWhereInput[] = [];

  if (query.search) {
    andConditions.push({
      OR: [
        { title: { contains: query.search, mode: 'insensitive' } },
        { city: { contains: query.search, mode: 'insensitive' } },
        { pinCode: { contains: query.search, mode: 'insensitive' } },
        {
          hostProfile: {
            fullName: { contains: query.search, mode: 'insensitive' },
          },
        },
      ],
    });
  }

  if (query.connectorType) {
    andConditions.push({ connectorType: query.connectorType });
  }

  if (query.availability === 'available') {
    andConditions.push({ isAvailable: true, isModeratedHidden: false });
  } else if (query.availability === 'unavailable') {
    andConditions.push({ isAvailable: false });
  } else if (query.availability === 'hidden') {
    andConditions.push({ isModeratedHidden: true });
  }

  const where: Prisma.ChargerWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};
  const skip = (query.page - 1) * query.limit;

  const [total, chargers] = await Promise.all([
    prisma.charger.count({ where }),
    prisma.charger.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: query.limit,
      include: {
        hostProfile: {
          select: {
            id: true,
            userId: true,
            fullName: true,
            user: {
              select: {
                email: true,
                isActive: true,
                isSuspended: true,
              },
            },
          },
        },
        _count: {
          select: { bookings: true, reviews: true },
        },
      },
    }),
  ]);

  return {
    chargers: chargers.map((c) => ({
      id: c.id,
      title: c.title,
      description: c.description,
      address: c.address,
      city: c.city,
      state: c.state,
      pinCode: c.pinCode,
      latitude: c.latitude,
      longitude: c.longitude,
      connectorType: c.connectorType,
      chargerPowerKw: c.chargerPowerKw,
      pricingType: c.pricingType,
      price: Number(c.price),
      isAvailable: c.isAvailable,
      isModeratedHidden: c.isModeratedHidden,
      moderationReason: c.moderationReason,
      moderatedAt: c.moderatedAt,
      hostProfileId: c.hostProfileId,
      hostUserId: c.hostProfile.userId,
      hostName: c.hostProfile.fullName,
      hostEmail: c.hostProfile.user.email,
      hostSuspended:
        c.hostProfile.user.isSuspended || !c.hostProfile.user.isActive,
      bookingsCount: c._count.bookings,
      reviewsCount: c._count.reviews,
      createdAt: c.createdAt,
    })),
    pagination: buildPagination(total, query.page, query.limit),
  };
}

export async function getAdminChargerDetails(chargerId: string) {
  const charger = await prisma.charger.findUnique({
    where: { id: chargerId },
    include: {
      hostProfile: {
        select: {
          id: true,
          userId: true,
          fullName: true,
          phone: true,
          city: true,
          state: true,
          user: {
            select: { email: true, isActive: true, isSuspended: true },
          },
        },
      },
      bookings: {
        orderBy: { createdAt: 'desc' },
        take: 15,
        include: {
          customer: { select: PARTICIPANT_SELECT },
          host: { select: PARTICIPANT_SELECT },
        },
      },
      reviews: {
        orderBy: { createdAt: 'desc' },
        include: {
          customer: { select: { id: true, name: true } },
        },
      },
    },
  });

  if (!charger) {
    throw new AppError('Charger not found', 404, 'CHARGER_NOT_FOUND');
  }

  return {
    charger: {
      id: charger.id,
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
      moderatedAt: charger.moderatedAt,
      createdAt: charger.createdAt,
    },
    host: {
      hostProfileId: charger.hostProfile.id,
      userId: charger.hostProfile.userId,
      fullName: charger.hostProfile.fullName,
      phone: charger.hostProfile.phone,
      email: charger.hostProfile.user.email,
      city: charger.hostProfile.city,
      state: charger.hostProfile.state,
      isSuspended:
        charger.hostProfile.user.isSuspended ||
        !charger.hostProfile.user.isActive,
    },
    bookings: charger.bookings.map((b) =>
      toSafeBooking(b, { includeExactAddress: true })
    ),
    reviews: charger.reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      isHidden: r.isHidden,
      moderationReason: r.moderationReason,
      reviewerName: r.customer.name,
      createdAt: r.createdAt,
    })),
  };
}

export async function moderateChargerListing(
  adminId: string,
  chargerId: string,
  input: ModerateActionInput
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.charger.findUnique({
      where: { id: chargerId },
    });

    if (!existing) {
      throw new AppError('Charger not found', 404, 'CHARGER_NOT_FOUND');
    }

    const isHide = input.action === 'HIDE';

    const updated = await tx.charger.update({
      where: { id: chargerId },
      data: isHide
        ? {
            isModeratedHidden: true,
            moderationReason: input.reason,
            moderatedAt: new Date(),
          }
        : {
            isModeratedHidden: false,
            moderationReason: null,
            moderatedAt: null,
          },
    });

    await tx.adminAuditLog.create({
      data: {
        adminId,
        actionType: isHide
          ? AdminActionType.CHARGER_HIDDEN
          : AdminActionType.CHARGER_REACTIVATED,
        targetType: AdminTargetType.CHARGER,
        targetId: chargerId,
        reason: input.reason,
      },
    });

    return {
      id: updated.id,
      title: updated.title,
      isAvailable: updated.isAvailable,
      isModeratedHidden: updated.isModeratedHidden,
      moderationReason: updated.moderationReason,
      moderatedAt: updated.moderatedAt,
    };
  });
}

export async function listAdminBookings(query: ListAdminBookingsQuery) {
  const andConditions: Prisma.BookingWhereInput[] = [];

  if (query.search) {
    andConditions.push({
      OR: [
        { bookingNumber: { contains: query.search, mode: 'insensitive' } },
        { chargerTitleSnapshot: { contains: query.search, mode: 'insensitive' } },
        { customer: { name: { contains: query.search, mode: 'insensitive' } } },
        { customer: { email: { contains: query.search, mode: 'insensitive' } } },
        { host: { name: { contains: query.search, mode: 'insensitive' } } },
        { host: { email: { contains: query.search, mode: 'insensitive' } } },
      ],
    });
  }

  if (query.status) {
    andConditions.push({ status: query.status });
  }

  if (query.bookingDate) {
    andConditions.push({ bookingDate: query.bookingDate });
  }

  const where: Prisma.BookingWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};
  const skip = (query.page - 1) * query.limit;

  const [total, bookings] = await Promise.all([
    prisma.booking.count({ where }),
    prisma.booking.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: query.limit,
      include: {
        customer: { select: PARTICIPANT_SELECT },
        host: { select: PARTICIPANT_SELECT },
        review: { select: { id: true } },
      },
    }),
  ]);

  return {
    bookings: bookings.map((b) =>
      toSafeBooking(b, { includeExactAddress: true })
    ),
    pagination: buildPagination(total, query.page, query.limit),
  };
}

export async function getAdminBookingDetails(bookingId: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      customer: { select: PARTICIPANT_SELECT },
      host: { select: PARTICIPANT_SELECT },
      review: { select: { id: true } },
    },
  });

  if (!booking) {
    throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
  }

  return toSafeBooking(booking, { includeExactAddress: true });
}

export async function listAdminReviews(query: ListAdminReviewsQuery) {
  const andConditions: Prisma.ReviewWhereInput[] = [];

  if (query.search) {
    andConditions.push({
      OR: [
        { chargerTitleSnapshot: { contains: query.search, mode: 'insensitive' } },
        { comment: { contains: query.search, mode: 'insensitive' } },
        { customer: { name: { contains: query.search, mode: 'insensitive' } } },
        { host: { name: { contains: query.search, mode: 'insensitive' } } },
      ],
    });
  }

  if (query.rating !== undefined) {
    andConditions.push({ rating: query.rating });
  }

  if (query.moderation === 'visible') {
    andConditions.push({ isHidden: false });
  } else if (query.moderation === 'hidden') {
    andConditions.push({ isHidden: true });
  }

  const where: Prisma.ReviewWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};
  const skip = (query.page - 1) * query.limit;

  const [total, reviews] = await Promise.all([
    prisma.review.count({ where }),
    prisma.review.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: query.limit,
      include: {
        customer: { select: { id: true, name: true, email: true } },
        host: { select: { id: true, name: true, email: true } },
        booking: { select: { bookingNumber: true, bookingDate: true } },
      },
    }),
  ]);

  return {
    reviews: reviews.map((r) => ({
      id: r.id,
      bookingId: r.bookingId,
      bookingNumber: r.booking.bookingNumber,
      bookingDate: r.booking.bookingDate,
      chargerId: r.chargerId,
      chargerTitle: r.chargerTitleSnapshot,
      rating: r.rating,
      comment: r.comment,
      isHidden: r.isHidden,
      moderationReason: r.moderationReason,
      moderatedAt: r.moderatedAt,
      customer: r.customer,
      host: r.host,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    })),
    pagination: buildPagination(total, query.page, query.limit),
  };
}

export async function moderateReviewRecord(
  adminId: string,
  reviewId: string,
  input: ModerateActionInput
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.review.findUnique({
      where: { id: reviewId },
    });

    if (!existing) {
      throw new AppError('Review not found', 404, 'REVIEW_NOT_FOUND');
    }

    const isHide = input.action === 'HIDE';

    const updated = await tx.review.update({
      where: { id: reviewId },
      data: isHide
        ? {
            isHidden: true,
            moderationReason: input.reason,
            moderatedAt: new Date(),
          }
        : {
            isHidden: false,
            moderationReason: null,
            moderatedAt: null,
          },
    });

    await tx.adminAuditLog.create({
      data: {
        adminId,
        actionType: isHide
          ? AdminActionType.REVIEW_HIDDEN
          : AdminActionType.REVIEW_RESTORED,
        targetType: AdminTargetType.REVIEW,
        targetId: reviewId,
        reason: input.reason,
      },
    });

    return {
      id: updated.id,
      rating: updated.rating,
      comment: updated.comment,
      isHidden: updated.isHidden,
      moderationReason: updated.moderationReason,
      moderatedAt: updated.moderatedAt,
    };
  });
}

export async function listAdminActivityLogs(query: ListAdminActivityQuery) {
  const andConditions: Prisma.AdminAuditLogWhereInput[] = [];

  if (query.actionType) {
    andConditions.push({ actionType: query.actionType });
  }
  if (query.targetType) {
    andConditions.push({ targetType: query.targetType });
  }

  const where: Prisma.AdminAuditLogWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};
  const skip = (query.page - 1) * query.limit;

  const [total, logs] = await Promise.all([
    prisma.adminAuditLog.count({ where }),
    prisma.adminAuditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: query.limit,
      include: {
        admin: {
          select: { id: true, name: true, email: true },
        },
      },
    }),
  ]);

  return {
    logs,
    pagination: buildPagination(total, query.page, query.limit),
  };
}
