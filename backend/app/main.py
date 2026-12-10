import base64
import json
import os

import httpx
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Crystaldive Global")

# Configure comma-separated trusted frontend origins in CORS_ORIGINS.
# Do not use wildcard origins together with credentialed browser requests.
_default_origins = "https://crystal-dive-global.vercel.app,https://crystaldive-global.github.io"
_allowed_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", _default_origins).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)

MAX_IMAGE_BYTES = 8 * 1024 * 1024
ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}


def _detect_image_type(data: bytes) -> str | None:
    """Detect supported image formats from their signatures, not client MIME alone."""
    if data.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    return None


@app.get("/")
def root():
    return {"message": "Crystaldive Global API is running"}


@app.get("/health")
def health():
    return {"status": "ok", "app": "Crystaldive Global"}


@app.post("/api/mineral-vision")
async def mineral_vision(image: UploadFile = File(...), task: str = Form("mineral-identification"), catalog: str = Form("gemological-and-industrial-minerals")):
    """Return evidence-labelled visual candidates. Requires a server-side OPENAI_API_KEY."""
    if task != "mineral-identification":
        raise HTTPException(status_code=400, detail="Unsupported analysis task.")
    api_key = os.getenv("OPENAI_API_KEY", "").strip()
    if not api_key:
        raise HTTPException(status_code=503, detail="Vision analysis is not configured on the server.")
    model = os.getenv("OPENAI_VISION_MODEL", "gpt-4o-mini").strip() or "gpt-4o-mini"

    data = await image.read(MAX_IMAGE_BYTES + 1)
    if not data:
        raise HTTPException(status_code=400, detail="The uploaded image is empty.")
    if len(data) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="Image exceeds the 8 MB server limit.")
    detected_type = _detect_image_type(data)
    if detected_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(status_code=415, detail="Use a valid JPEG, PNG, or WebP image.")
    encoded = base64.b64encode(data).decode("ascii")
    image_url = f"data:{detected_type};base64,{encoded}"

    system_prompt = (
        "You are an assistant for preliminary mineralogical field screening. "
        "Never claim certainty from a photograph. Do not infer geographic origin, "
        "natural/synthetic status, treatment, grade, reserves, or market value. "
        "Distinguish minerals from rocks, ores, gems, glass, and possible imitations. "
        "If evidence is inadequate, return an empty candidates array and explain what "
        "additional safe observations or tests are needed. Return JSON only."
    )
    user_prompt = (
        f"Task: {task}. Reference catalog scope: {catalog}. Analyze only visible features. "
        "Return a JSON object with keys candidates (array of at most 5 objects, each with "
        "name, confidence from 0 to 1 as an uncalibrated model score, explanation, and "
        "visual_features array), limitations (string), and recommended_next_tests (array). "
        "Explain that visual scores are not calibrated probabilities and cannot confirm identity. "
        "Do not invent measurements, citations, or database matches. If the specimen is not "
        "clear enough, say so."
    )
    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": [
                {"type": "text", "text": user_prompt},
                {"type": "image_url", "image_url": {"url": image_url, "detail": "high"}},
            ]},
        ],
        "response_format": {"type": "json_object"},
        "max_tokens": 900,
        "temperature": 0.2,
    }
    try:
        async with httpx.AsyncClient(timeout=50.0) as client:
            response = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                json=payload,
            )
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="Vision provider timed out. Please retry.")
    except httpx.HTTPError:
        raise HTTPException(status_code=502, detail="Vision provider could not be reached.")
    if response.status_code == 429:
        raise HTTPException(status_code=429, detail="Vision service rate limit or quota reached.")
    if response.status_code >= 400:
        # Avoid returning provider internals or secrets to the client.
        raise HTTPException(status_code=502, detail="Vision provider rejected the request. Check server configuration and model availability.")
    try:
        provider_data = response.json()
        content = provider_data["choices"][0]["message"]["content"]
        parsed = json.loads(content)
    except (ValueError, KeyError, IndexError, TypeError):
        raise HTTPException(status_code=502, detail="Vision provider returned an invalid response.")

    candidates = parsed.get("candidates", [])
    if not isinstance(candidates, list):
        candidates = []
    cleaned = []
    for candidate in candidates[:5]:
        if not isinstance(candidate, dict) or not isinstance(candidate.get("name"), str) or not candidate["name"].strip():
            continue
        score = candidate.get("confidence")
        try:
            score = float(score)
            if not 0 <= score <= 1:
                score = None
        except (TypeError, ValueError):
            score = None
        features = candidate.get("visual_features", [])
        if not isinstance(features, list):
            features = []
        cleaned.append({
            "name": candidate["name"].strip()[:120],
            "confidence": score,
            "explanation": str(candidate.get("explanation", ""))[:1200],
            "visual_features": [str(x)[:160] for x in features[:8]],
        })
    limitations = str(parsed.get("limitations") or "Visual suggestions only; model scores are not calibrated probabilities. Confirm using appropriate physical tests and qualified laboratory analysis where needed.")[:1500]
    next_tests = parsed.get("recommended_next_tests", [])
    if not isinstance(next_tests, list):
        next_tests = []
    return {
        "candidates": cleaned,
        "limitations": limitations,
        "recommended_next_tests": [str(x)[:240] for x in next_tests[:8]],
        "model": model,
        "method": "AI visual screening",
        "verified_identity": False,
    }
