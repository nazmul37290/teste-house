-- No-op: the legacy combo_components table is intentionally removed by the
-- preceding separate_combo_offers migration. This generated follow-up used to
-- alter that removed table and made the shadow database reset fail.
SELECT 1;
