# Suppressions and defect remediation

A defect is a quality issue that reduces discoverability; a suppression removes the listing from customer view until it is fixed.

Typical suppression reasons:

- Missing or invalid required attributes (title, brand, category, image, description).
- Price or currency values that fail validation.
- Duplicate SKU identifiers or conflicting variant data.
- Stale records that have not been refreshed within the agreed window.

Recommended workflow:

1. Identify the failing quality dimension using the scoring framework.
2. Retrieve the relevant policy document to confirm the rule.
3. Correct the source attribute, not just the cached listing.
4. Re-run scoring and confirm the overall score is above the acceptance threshold.
5. Log the root cause so recurring issues can be fixed upstream.

Track defect rate by category and by dimension. A high defect rate on a high-volume category is a higher priority than a high rate on a tiny category.
