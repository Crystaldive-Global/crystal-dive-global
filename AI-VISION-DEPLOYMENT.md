# Deploying Crystal Dive Global AI Vision API

The app is static HTML. A real vision model needs a server endpoint; never put a provider API key in client-side code.

## Deployment

This endpoint is a Vercel Node.js Function. Add this repository to a Vercel project and deploy the review branch as a preview deployment. The root vercel.json configures the function timeout. Do not promote to production without owner approval.

## Server environment variables

- OPENAI_API_KEY: secret API key stored only on the server.
- ALLOWED_ORIGINS: comma-separated exact origins permitted to call the API, such as the preview app origin and current HTTPS app origin. Do not use a wildcard.
- VISION_MODEL: optional vision-capable model identifier enabled for your API account; defaults to gpt-4.1-mini.

Do not commit secret values to GitHub or paste them into app-new.html. API usage may incur charges; set budget and usage alerts before enabling for testers.

## Endpoint

POST /api/mineral-vision accepts multipart/form-data with one image field. It validates size (12 MB max), MIME type and file signature, restricts CORS to ALLOWED_ORIGINS, and returns up to five candidates. Scores are not calibrated probabilities. Uploads are forwarded to the configured vision provider and are not intentionally persisted by this function.

## Connect the app

After preview deployment, enter the full HTTPS endpoint URL ending in /api/mineral-vision in Camera Scan. Add the exact app origin to ALLOWED_ORIGINS. If the app remains hosted only on GitHub Pages, this function will not execute there; deploy it to a serverless host and configure the app with that endpoint.

## Validation before release

Test JPEG, PNG and WebP; oversized and fake files; malformed provider responses; outages; allowed and rejected origins; poor lighting; cut gems; rough crystals; host rock; ores; simulants; glass; and non-mineral images. Measure top-1/top-5 accuracy and unknown rejection against labelled holdout specimens. Add distributed rate limiting/abuse protection and review privacy disclosures before public release. The handler has origin and upload checks but no shared distributed rate limiter.
