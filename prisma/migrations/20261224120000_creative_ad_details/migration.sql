-- Additive only: five optional (nullable) columns on CreativeStudioAsset for
-- the ad details a customer can save with their own uploaded ad. No existing
-- column, row or index is changed or dropped; existing rows read as "no
-- details". Adding nullable columns without defaults is a metadata-only
-- change in Postgres.

-- AlterTable
ALTER TABLE "CreativeStudioAsset" ADD COLUMN "adPrimaryText" TEXT,
ADD COLUMN "adHeadline" TEXT,
ADD COLUMN "adCallToAction" TEXT,
ADD COLUMN "adDestinationUrl" TEXT,
ADD COLUMN "notesForMairo" TEXT;
