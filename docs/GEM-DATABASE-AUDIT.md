# Gem database audit — initial static findings

Inspected `gems-database.js` on `main` during the first source audit.

- Parsed records: **527**.
- Unique names after case-insensitive trimming: **526**.
- Duplicate name detected: **Azurite Blue** (appears twice).
- All 527 records include the same five schema fields: `name`, `ri`, `biref`, `fluor`, `color`, `system` (six fields counting name).
- The file does not attach a source URL, source publication/version, value range, specimen context, or verification status to each property.
- Several fields appear to use single representative values for varieties whose actual properties can vary by composition, treatment, origin, orientation, or measurement conditions. Those entries must not be labelled laboratory-verified.

This is a static structural audit, not a scientific validation of each value. Before calling the library verified, compare every value with authoritative sources, add provenance per property/record, distinguish ranges from typical values, and record reviewer/date. Keep the current values available while flagging unreviewed data rather than silently inventing corrections.
