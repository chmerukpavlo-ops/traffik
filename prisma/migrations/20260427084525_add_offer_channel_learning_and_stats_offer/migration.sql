-- CreateEnum
CREATE TYPE "TrafficChannel" AS ENUM ('CRYPTO', 'GAMBLING', 'NUTRA', 'DATING', 'FINANCE', 'SWEEPSTAKE', 'OTHER');

-- AlterTable
ALTER TABLE "Offer" ADD COLUMN     "channel" "TrafficChannel" NOT NULL DEFAULT 'OTHER',
ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "Stats" ADD COLUMN     "offerId" TEXT;

-- CreateTable
CREATE TABLE "LearningMaterial" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LearningMaterial_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LearningMaterial_slug_key" ON "LearningMaterial"("slug");

-- CreateIndex
CREATE INDEX "LearningMaterial_isPublished_category_idx" ON "LearningMaterial"("isPublished", "category");

-- CreateIndex
CREATE INDEX "LearningMaterial_createdAt_idx" ON "LearningMaterial"("createdAt");

-- CreateIndex
CREATE INDEX "LinkRequest_userId_offerId_status_idx" ON "LinkRequest"("userId", "offerId", "status");

-- CreateIndex
CREATE INDEX "Offer_isActive_channel_idx" ON "Offer"("isActive", "channel");

-- CreateIndex
CREATE INDEX "Stats_userId_offerId_date_idx" ON "Stats"("userId", "offerId", "date");

-- AddForeignKey
ALTER TABLE "Stats" ADD CONSTRAINT "Stats_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "Offer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LearningMaterial" ADD CONSTRAINT "LearningMaterial_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
