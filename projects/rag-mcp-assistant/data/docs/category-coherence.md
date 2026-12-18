# Category coherence

The catalog accepts five top-level categories: `electronics`, `home`, `fashion`, `beauty` and `sports`.

- Assign the most specific valid category available in the taxonomy.
- The title must not equal the category name; a title that only repeats the category adds no customer information.
- Brand placeholders such as `unknown`, `n/a` and `none` are treated as incomplete.
- An invalid category is a hard defect and blocks the listing from being published.
- Cross-category attributes, such as a clothing size on an electronics item, indicate a mapping error.

Common defects: `invalid` category values, placeholder brands, and titles copied from the category field.

Remediation: map the source category to the allowed taxonomy, replace placeholder brands from the supplier feed, and re-score the SKU.
