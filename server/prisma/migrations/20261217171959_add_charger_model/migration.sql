-- CreateEnum
CREATE TYPE "ConnectorType" AS ENUM ('SOCKET_15A', 'TYPE_2_AC', 'CCS2_DC', 'CHADEMO');

-- CreateEnum
CREATE TYPE "PricingType" AS ENUM ('PER_HOUR', 'PER_KWH');

-- CreateTable
CREATE TABLE "chargers" (
    "id" TEXT NOT NULL,
    "hostProfileId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "pinCode" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "connectorType" "ConnectorType" NOT NULL,
    "chargerPowerKw" DOUBLE PRECISION NOT NULL,
    "pricingType" "PricingType" NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "isAvailable" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chargers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "chargers_hostProfileId_idx" ON "chargers"("hostProfileId");

-- CreateIndex
CREATE INDEX "chargers_isAvailable_city_idx" ON "chargers"("isAvailable", "city");

-- CreateIndex
CREATE INDEX "chargers_connectorType_idx" ON "chargers"("connectorType");

-- AddForeignKey
ALTER TABLE "chargers" ADD CONSTRAINT "chargers_hostProfileId_fkey" FOREIGN KEY ("hostProfileId") REFERENCES "host_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
