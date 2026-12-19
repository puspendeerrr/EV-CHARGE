-- CreateEnum
CREATE TYPE "DayOfWeek" AS ENUM ('MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY');

-- CreateTable
CREATE TABLE "charger_weekly_days" (
    "id" TEXT NOT NULL,
    "chargerId" TEXT NOT NULL,
    "dayOfWeek" "DayOfWeek" NOT NULL,
    "isEnabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "charger_weekly_days_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "charger_weekly_slots" (
    "id" TEXT NOT NULL,
    "weeklyDayId" TEXT NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "charger_weekly_slots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "charger_availability_exceptions" (
    "id" TEXT NOT NULL,
    "chargerId" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "isAvailable" BOOLEAN NOT NULL DEFAULT false,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "charger_availability_exceptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "charger_exception_slots" (
    "id" TEXT NOT NULL,
    "exceptionId" TEXT NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "charger_exception_slots_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "charger_weekly_days_chargerId_idx" ON "charger_weekly_days"("chargerId");

-- CreateIndex
CREATE UNIQUE INDEX "charger_weekly_days_chargerId_dayOfWeek_key" ON "charger_weekly_days"("chargerId", "dayOfWeek");

-- CreateIndex
CREATE INDEX "charger_weekly_slots_weeklyDayId_idx" ON "charger_weekly_slots"("weeklyDayId");

-- CreateIndex
CREATE UNIQUE INDEX "charger_weekly_slots_weeklyDayId_startTime_endTime_key" ON "charger_weekly_slots"("weeklyDayId", "startTime", "endTime");

-- CreateIndex
CREATE INDEX "charger_availability_exceptions_chargerId_date_idx" ON "charger_availability_exceptions"("chargerId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "charger_availability_exceptions_chargerId_date_key" ON "charger_availability_exceptions"("chargerId", "date");

-- CreateIndex
CREATE INDEX "charger_exception_slots_exceptionId_idx" ON "charger_exception_slots"("exceptionId");

-- CreateIndex
CREATE UNIQUE INDEX "charger_exception_slots_exceptionId_startTime_endTime_key" ON "charger_exception_slots"("exceptionId", "startTime", "endTime");

-- AddForeignKey
ALTER TABLE "charger_weekly_days" ADD CONSTRAINT "charger_weekly_days_chargerId_fkey" FOREIGN KEY ("chargerId") REFERENCES "chargers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "charger_weekly_slots" ADD CONSTRAINT "charger_weekly_slots_weeklyDayId_fkey" FOREIGN KEY ("weeklyDayId") REFERENCES "charger_weekly_days"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "charger_availability_exceptions" ADD CONSTRAINT "charger_availability_exceptions_chargerId_fkey" FOREIGN KEY ("chargerId") REFERENCES "chargers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "charger_exception_slots" ADD CONSTRAINT "charger_exception_slots_exceptionId_fkey" FOREIGN KEY ("exceptionId") REFERENCES "charger_availability_exceptions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
