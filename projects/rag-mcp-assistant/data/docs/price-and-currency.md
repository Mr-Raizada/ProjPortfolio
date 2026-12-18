# Price and currency rules

- Price must be a positive number. Zero and negative values are invalid.
- Currency must be one of `INR`, `USD` or `EUR` in this feed.
- Store the numeric price without the currency symbol; the symbol belongs in the display layer.
- Keep the price consistent with the variant: a higher-capacity or larger model should not be cheaper than the base variant.
- If a promotional price is used, keep the list price in a separate attribute so discount calculations remain auditable.

Common defects: negative price, price stored as text with a symbol, and an unsupported currency code.

Remediation: parse the source price into a number, map the currency to the allowed code list, and re-run validation.
