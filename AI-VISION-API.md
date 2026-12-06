# Crystal Dive Global vision API contract

This document describes the server-side contract used by the Camera Scan front end. The static HTML must never contain a private model-provider API key.

## Request

- Method: `POST`
- Content-Type: `multipart/form-data`
- Fields:
  - `image`: one JPEG, PNG or WebP specimen image (maximum 12 MB)
  - `task`: `mineral-identification`
  - `catalog`: `gemological-and-industrial-minerals`

The service should validate file type by content, enforce size limits, strip unnecessary metadata, rate-limit requests, and avoid retaining uploads unless the privacy notice explicitly permits it. Keep provider credentials in server-side environment variables. Configure CORS to allow only the deployed app origins.

## Response

Return JSON in this shape:

    {
      "candidates": [
        {
          "name": "Quartz",
          "confidence": 0.72,
          "explanation": "The visible habit and translucency are compatible with quartz.",
          "visual_features": ["translucent", "six-sided-looking crystal"]
        }
      ],
      "limitations": "Photographs cannot determine specific gravity, refractive index, composition, treatment, or authenticity."
    }

`confidence` is an uncalibrated model score in the range 0–1, not a probability. Return several ranked candidates where appropriate. If image quality is poor or the model is unsure, return an explicit low-confidence result rather than guessing. Never claim laboratory-grade identification from a photograph.

## Model and validation requirements

Use a mineral/gem-focused vision model or a documented vision model plus a curated candidate vocabulary; a generic object classifier alone is not adequate for species-level claims. Evaluate against a held-out dataset covering rough and cut specimens, multiple lighting conditions, common look-alikes, host rock, altered surfaces, and industrial ore textures. Track top-1/top-5 accuracy, calibration, unknown-specimen rejection, and performance by class before presenting model scores as confidence.

The app's image preview and colour shortlist work without this API. The AI button is intentionally not active as an identification engine until a compatible endpoint is deployed and configured.
