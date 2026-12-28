-- CreateEnum
CREATE TYPE "WashStatus" AS ENUM ('PENDING', 'ACTIVE', 'BLOCKED');

-- CreateEnum
CREATE TYPE "ServiceType" AS ENUM ('EXTERIOR', 'FULL', 'INTERIOR');

-- CreateEnum
CREATE TYPE "BookingStatus" AS ENUM ('PENDING', 'PAID', 'COMPLETED', 'CANCELLED');

-- CreateTable
CREATE TABLE "washes" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "box_count" INTEGER NOT NULL,
    "status" "WashStatus" NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT "washes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bookings" (
    "id" SERIAL NOT NULL,
    "wash_id" INTEGER NOT NULL,
    "box" INTEGER NOT NULL,
    "starts_at" TIMESTAMPTZ(3) NOT NULL,
    "car_plate" TEXT NOT NULL,
    "service" "ServiceType" NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "status" "BookingStatus" NOT NULL DEFAULT 'PENDING',

    CONSTRAINT "bookings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "amenities" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "amenities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wash_amenities" (
    "wash_id" INTEGER NOT NULL,
    "amenity_id" INTEGER NOT NULL,

    CONSTRAINT "wash_amenities_pkey" PRIMARY KEY ("wash_id","amenity_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "bookings_one_car_per_slot" ON "bookings"("wash_id", "box", "starts_at") WHERE (status <> 'CANCELLED'::"BookingStatus");

-- CreateIndex
CREATE UNIQUE INDEX "amenities_name_key" ON "amenities"("name");

-- AddForeignKey
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_wash_id_fkey" FOREIGN KEY ("wash_id") REFERENCES "washes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "wash_amenities" ADD CONSTRAINT "wash_amenities_wash_id_fkey" FOREIGN KEY ("wash_id") REFERENCES "washes"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "wash_amenities" ADD CONSTRAINT "wash_amenities_amenity_id_fkey" FOREIGN KEY ("amenity_id") REFERENCES "amenities"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
