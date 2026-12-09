# Crystal Dive Global — validation and release audit

## Scope and status
This is a working audit record, not a claim of laboratory certification. Changes on this branch are deliberately separated from `main`; merge/deploy only after review and regression testing.

## Findings from source inspection
- `app-new.html` contains an SG calculator, repeated measurements, temperature-aware water density, thread correction, a reference library, a property-matching identifier, camera UI, and device-local saved results.
- The hero's former “±0.02 SG Standard Tolerance” claim was not defensible as a universal standard and is replaced with a repeatability-oriented label.
- SG computation is extracted to `scientific-core.js` and rejects temperatures outside 0–40 °C and physically invalid weight combinations instead of silently clamping.
- The property matcher labels scores as database property matches, not probabilities. This needs further review of score weighting, missing properties, and data quality.
- The interface uses `localStorage`; this is device/browser-local storage, not cloud backup or synchronization. IndexedDB migration is a future task.
- The repository has a FastAPI health endpoint. Its current CORS configuration allows all origins while credentials are enabled; production CORS must be restricted to the real app origin(s).
- A public client-side vision endpoint must never contain provider secrets. The deployed backend must validate uploads, constrain size/type, rate-limit, authenticate if needed, and keep secrets in server-side environment variables.

## Required remaining verification
1. Run browser smoke tests on Android and desktop for all tabs/buttons, including offline and reload.
2. Validate jewelry metal-volume assumptions and stone SG assumptions against known reference examples; do not use SG alone to infer karat or authenticity.
3. Audit all reference records against primary/authoritative sources, add source and review metadata, and distinguish ranges from single-point values.
4. Audit camera backend endpoint configuration and image processing end-to-end; model outputs are candidates only.
5. Test save/edit/delete/export, storage-full handling, privacy, and backup/recovery.
6. Add report generation with specimen ID, date, raw observations, calculations/formula, reference values, sources, limitations, and preliminary/non-lab status.
7. Add accessible labels, keyboard/screen-reader review, CSP/security headers where deployment permits, and error logging without sensitive data.
8. Verify actual production entry point and hosting settings before deployment.

## Scientific benchmark
GIA describes identification as combining appropriate standard tests (including refractive index, specific gravity, polariscope, dichroscope, spectroscope and UV observations where applicable), with advanced tests when needed. A single photograph or one physical property is not sufficient for many identity/treatment determinations.
- GIA, “How GIA Analyzes Colored Stones from Start to Finish”: https://www.gia.edu/gia-news-research/guide-how-gia-analyzes-colored-stones
- GIA, “Analysis of Gemstones at GIA Laboratories”: https://www.gia.edu/gems-gemology/winter-2024-gemstone-analysis
