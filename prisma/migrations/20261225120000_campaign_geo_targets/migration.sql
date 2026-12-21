-- Several places per campaign (cities with radii, ZIP codes, a state, a pin). Nullable, additive.
ALTER TABLE "MairoCampaign" ADD COLUMN "geoTargetsJson" TEXT;
