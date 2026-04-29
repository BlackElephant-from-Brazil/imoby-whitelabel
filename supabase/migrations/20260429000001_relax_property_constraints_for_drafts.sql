-- Relax business-rule constraints so they only apply to published properties.
-- Drafts (published_at IS NULL) may omit prices and purpose flags.

ALTER TABLE properties
  DROP CONSTRAINT has_purpose,
  DROP CONSTRAINT rent_price_when_for_rent,
  DROP CONSTRAINT sale_price_when_for_sale;

ALTER TABLE properties
  ADD CONSTRAINT has_purpose
    CHECK (published_at IS NULL OR for_rent OR for_sale),
  ADD CONSTRAINT rent_price_when_for_rent
    CHECK (published_at IS NULL OR NOT for_rent OR rent_price IS NOT NULL),
  ADD CONSTRAINT sale_price_when_for_sale
    CHECK (published_at IS NULL OR NOT for_sale OR sale_price IS NOT NULL);
