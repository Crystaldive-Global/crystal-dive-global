# Secure AI mineral-vision endpoint setup

This endpoint is implemented on the review branch in `backend/app/main.py`. It accepts JPEG, PNG, or WebP images up to 8 MB and returns a short list of visual candidates. It does not certify identity, origin, treatment, purity, ore grade, or value.

## Required server environment variables

- `OPENAI_API_KEY`: secret API key configured only in the backend host's server-side environment settings. Never put it in `app-new.html`, a public JavaScript file, GitHub source, or a message.
- `OPENAI_VISION_MODEL`: optional model override. Defaults to `gpt-4o-mini`; verify model access and current provider pricing before use.
- `CORS_ORIGINS`: optional comma-separated list of exact trusted frontend origins. If set, include each intended origin, such as `https://crystal-dive-global.vercel.app,https://crystaldive-global.github.io`. Do not include paths, wildcards, or trailing slashes.

## Expected behavior

- If `OPENAI_API_KEY` is absent, the endpoint returns HTTP 503 and the rest of the app remains usable.
- Invalid image signatures, unsupported types, empty files, and files over the server limit are rejected.
- Provider timeouts, quota/rate limits, and malformed responses produce explicit errors without returning provider internals.
- The model's confidence field is an uncalibrated score, not a probability. Results are preliminary visual candidates.
- AI requests send the selected specimen image to the configured provider. Do not upload private, sensitive, or location-identifying photos unless the user has permission and accepts the provider's applicable data terms.

## Deployment checklist

1. Deploy the backend code from the review branch only to a non-production preview/staging target.
2. Add `OPENAI_API_KEY` using the hosting provider's secret/environment-variable interface; never commit the value.
3. Set `CORS_ORIGINS` to the exact frontend origins that will call this endpoint.
4. Verify `GET /health`, then test `POST /api/mineral-vision` with an allowed image, no key, invalid MIME/signature, oversized image, and provider failure.
5. Confirm that the UI displays candidates and limitations and gracefully reports network/API failures.
6. Check current provider pricing, rate limits, usage controls, and privacy terms before enabling for subscribers.

**Current status:** code added to the review branch. This does not configure secrets, deploy the endpoint, or prove that the live service is working.
