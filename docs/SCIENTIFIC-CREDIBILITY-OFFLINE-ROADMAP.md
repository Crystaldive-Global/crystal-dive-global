# Crystal Dive Global — Scientific Credibility & Offline-First Roadmap

**Status:** Planning document for review branch `audit/scientific-validation` only.  
**Release rule:** Do not merge to `main`, publish, or deploy production without explicit owner approval.

## Product direction

- **First priority:** scientific accuracy and professional credibility.
- **Audience:** students, collectors, geologists, and trained professionals equally.
- **Offline strategy:** the mineral reference library and field records work offline; AI image analysis runs only when a network connection and configured service are available.
- **Geographic scope:** global coverage across world regions, not an Africa-only catalogue. Apply the same evidence, source, uncertainty, licensing, and verification requirements to every region and subscriber.
- **Compatibility:** preserve the current dark/gold design and existing verified features. Prefer small, reversible changes over a rewrite.

## Existing app surface to preserve

Keep the current Crystal SG Test, Jewelry SG Test, Identify By SG, Crystal Library, Camera Scan, My Collection, Fake vs Real, Guide & FAQ, and About/Legal/Contact sections. Preserve the existing app entry points and behavior unless a test demonstrates a defect and the change is reviewed. The existing production branch and deployment must remain untouched during this plan.

## Implementation checkpoint — review branch

Implemented as an additive first increment:
- Added an offline field notebook in `app-new.html` with local-only records, manual optional coordinates, edit/delete, and JSON/CSV export.
- Added a source-linked global occurrence starter index spanning multiple world regions; current entries are regional coloured-stone summaries, not an exhaustive global mineral-deposit database.
- Updated the service worker to precache the app shell and new data/tools assets, and made the PWA manifest paths deployment-relative.
- Added a server-side `POST /api/mineral-vision` endpoint that requires a server-side `OPENAI_API_KEY`, validates image signatures/types and size, and returns preliminary visual candidates with limitations.
- Added tests for global coverage, additive UI sections, offline assets, and JavaScript syntax; CI also compiles the backend Python file.

Not yet completed or proven: live browser/Android and airplane-mode tests, server deployment and secret configuration, end-to-end AI-provider tests, source-by-source validation of all existing mineral records, and a comprehensive worldwide mineral/ore/deposit inventory. The AI feature will not operate until the backend is deployed with valid configuration. See [AI Vision Setup](AI-VISION-SETUP.md).

## Phase 0 — Baseline, safety and regression inventory

1. Record the current review-branch commit and enumerate app tabs, script dependencies, data storage, API routes, and deployment entry points.
2. Add or confirm regression checks for navigation, saved collection records, CSV export, Crystal SG, Jewelry SG, Identify By SG, camera permission/capture, and graceful handling of an unavailable AI API.
3. Run scientific-core and gem-database tests; inspect all CI checks and resolve failures before adding new features.
4. Complete browser/mobile smoke testing on narrow Android screens, keyboard-only navigation, labels, and error states.
5. Confirm that secrets remain server-side and that CORS accepts only configured frontend origins.

**Acceptance:** baseline behavior is documented; tests are green; no change is made to `main` or production.

## Phase 1 — Scientific calculation and result integrity

1. Keep formulas in the reusable scientific core rather than duplicating calculation logic in UI code.
2. Validate every input for finite numeric values, valid units, physically meaningful ranges, and scale precision. Show actionable errors rather than silently coercing invalid values.
3. Add reference-value tests and edge cases for water temperature/density, buoyancy, thread/basket corrections, carat conversion, zero/negative values, missing readings, and rounding.
4. Clearly label direct measurements, derived values, reference-based estimates, assumptions, and unavailable results.
5. For mounted jewelry, explain that the inferred metal result depends on correct component mass/volume assumptions; unknown stones, voids, solder, settings and trapped bubbles can invalidate the estimate.
6. Never describe SG or an image result alone as proof of mineral identity, gemstone authenticity, gold purity, ore grade, or commercial value.

**Acceptance:** documented equations and units, reproducible examples, regression tests, and reports that expose method and limitations.

## Phase 2 — Mineral database quality and provenance

1. Keep the existing library available while auditing records; do not replace it with an unverified bulk dataset.
2. Define a versioned record schema: preferred name, aliases, mineral group, formula, crystal system, hardness range, density/SG range, cleavage, fracture, lustre, streak, optical/magnetic notes where supported, formation/associations, look-alikes, safety notes, source citations, source access date, and verification status.
3. Distinguish IMA-approved mineral species from gem varieties, trade names, rocks, ores, synthetic materials, and imitations.
4. Verify high-impact records against reliable sources (for example IMA mineral nomenclature, USGS material, and reputable gemological references). Record the source per claim where practical; do not imply all records are verified until the audit is complete.
5. Flag duplicates, contradictory ranges, missing units, implausible values and unsupported claims. Retain documented aliases rather than deleting them indiscriminately.
6. Add database schema tests, required-field checks, range checks, duplicate detection and sample citation coverage checks.

**Acceptance:** database validation is automated; each published record has a clear verification status; unverified records are visibly distinguished.

## Global mineral and geological occurrence standard

The occurrence catalogue is global by design and must not privilege one continent in coverage, discoverability, or subscriber access. The initial UI uses source-linked regional gemstone summaries across Africa, Asia, Europe/Asia, North America, South America, and Oceania. These are explicitly labelled starter summaries, not an exhaustive deposit inventory or proof of an individual specimen's geographic origin.

For future entries, record: stable record ID; commodity/mineral; country and locality with administrative naming; coordinates only when supported and safe to publish; deposit/host-rock or geological setting; occurrence type (reported, documented, historical, producing, or resource assessment); evidence date; source title, URL, author/agency, and access date; source/licence terms; verification status; and uncertainty/limitations. Separate mineral occurrence, mine, mineral district, resource estimate, production site, and gemstone-origin assessment. Never infer reserves, economic viability, active operations, or specimen origin from a locality summary.

Use internationally relevant source collections, including USGS Mineral Resources Data and GIA research where appropriate, and relevant national geological surveys, peer-reviewed publications, and recognized mineralogical references. Validate source licensing and attribution before importing data. Keep coverage gaps visible; do not fill them with invented or unsourced locations. All subscribers should have equivalent access to the same global reference catalogue unless an explicitly documented product tier says otherwise.

## Phase 3 — Offline mineral library and field notebook

### Offline library
1. Package a small, versioned baseline library with the app so core reference entries load without a connection.
2. Cache app shell and approved static assets using a service worker only after checking for an existing service worker and avoiding conflicts with the current app/PWA setup.
3. Provide search/filtering and mineral detail pages offline; show library version and last update date.
4. Make updates additive and versioned. If an update fails, keep the last known-good library and offer retry.

### Field notebook
1. Add a separate field-record workflow with a unique sample ID, date/time, optional coordinates (explicit permission and user control), locality text, lithology, field observations, photos where storage allows, associated tests, and notes.
2. Store drafts locally with schema versioning; support editing, deletion, export to CSV/JSON, and a human-readable report.
3. Make data-loss boundaries clear. Offer explicit backup/export before major schema migrations; do not silently upload private field locations.
4. Design synchronization as a later opt-in feature with conflict handling; local records must remain usable when signed out or offline.

**Acceptance:** airplane-mode tests show library search and field-record create/read/edit/delete/export still work; denied location permission does not block manual entry; refresh/reopen retains saved records where browser storage permits.

## Phase 4 — Evidence-led identification and connected AI

1. Keep AI optional and network-dependent. If offline, explain that image analysis needs a connection while allowing the user to save a photo and notes for later.
2. Add image-quality checks for blur, glare, poor exposure, low resolution and specimen occupying too little of the frame.
3. Return ranked candidates with evidence, conflicting observations, data references and a calibrated confidence label. Do not fabricate confidence percentages or citations.
4. Combine image candidates with user-entered physical tests (SG, hardness, streak, cleavage, magnetism, etc.) without treating any single observation as conclusive.
5. Include an “inconclusive / request another test” outcome and recommend safe, appropriate next steps.
6. Test image/backend integration, network failure, rate limits, malformed responses, missing API keys and safe server-side secret handling.

**Acceptance:** AI failure never breaks the rest of the app; results clearly separate visual suggestions from measured evidence and laboratory confirmation.

## Phase 5 — Shared experiences for four audiences

Use a shared data and calculation layer with audience-appropriate guidance, not four separate applications:
- **Students:** guided mineral tests, worked examples and quizzes.
- **Collectors:** specimen catalogue, provenance notes and comparison tools.
- **Geologists:** field notebook, locality/sample records and field observations.
- **Professionals:** transparent methods, versioned reports, export and traceable sources.

Keep these enhancements additive and avoid gating core safety/scientific limitations behind subscriptions.

## Phase 6 — Release gate

Before any merge or production release:
- All automated tests and CI checks pass.
- Browser and Android smoke tests pass for the existing and new workflows.
- Offline tests pass in airplane mode and after app restart.
- No secrets are present in client-side code or repository history.
- Scientific claims, sources, limitations and database verification status are reviewed.
- Accessibility, privacy, storage quotas, permission-denial and data-export behavior are checked.
- The actual production entry point and deployment configuration are verified.
- The owner explicitly approves merge/deployment.

## Immediate next actions

1. Inspect the current CI run and existing audit docs.
2. Finish regression and browser/mobile checks before expanding features.
3. Add reference-based scientific test cases and resolve any calculator edge cases.
4. Audit mineral records and publish verification status before adding more records.
5. Implement offline library and local field records as a small, separately testable increment.
6. Re-test connected AI and offline fallback, then update this roadmap with evidence and remaining blockers.

## Non-goals for this milestone

- No rewrite of the whole app.
- No claim of laboratory-grade or certified identification.
- No automatic upload of field coordinates.
- No production deployment, merge to `main`, or disruption to existing closed testing without explicit approval.


## Optional email backup implementation checkpoint

- Added optional passwordless email sign-in UI and an explicit user-triggered cloud backup/restore client on the review branch.
- First backup schema covers only the local field notebook (`cd_field_records_v1`) and saved collection (`cd_saved`); no background sync, photo upload, or backup history.
- Added Supabase table/RLS SQL, blank public-client configuration placeholders, and setup/privacy/release-gate documentation.
- **Not production-ready yet:** Supabase project URL/public anon key, Auth redirect/email delivery, and SQL setup must be configured by the owner; then test backup/restore, RLS isolation, Android link handling, and offline behavior on preview. Never use a service-role key in browser code. Do not merge or deploy without explicit approval.
