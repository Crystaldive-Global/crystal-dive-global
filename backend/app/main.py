import base64
import os

import httpx
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Crystaldive Global", version="1.1.0")

# The public HTML app needs to call this API from GitHub Pages.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

MAX_IMAGE_BYTES = 10 * 1024 * 1024
ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}


@app.get("/")
def root():
    return {"message": "Crystaldive Global API is running", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "ok", "app": "Crystaldive Global", "vision_configured": bool(os.getenv("OPENAI_API_KEY"))}


@app.post("/api/vision/analyze")
async def analyze_vision(image: UploadFile = File(...)):
    """Analyze a specimen photo using a server-side OpenAI-compatible vision model."""
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="AI vision is not configured. Add OPENAI_API_KEY in Vercel Project Settings > Environment Variables, then redeploy.",
        )

    content_type = (image.content_type or "").lower().split(";")[0].strip()
    if content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(status_code=415, detail="Unsupported image type. Upload a JPEG, PNG, WEBP, or GIF image.")

    data = await image.read(MAX_IMAGE_BYTES + 1)
    if not data:
        raise HTTPException(status_code=400, detail="The uploaded image is empty.")
    if len(data) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="Image exceeds the 10 MB limit. Choose a smaller photo.")

    mime = content_type if content_type != "image/gif" else "image/gif"
    image_data_url = f"data:{mime};base64,{base64.b64encode(data).decode('ascii')}"
    model = os.getenv("OPENAI_VISION_MODEL", "gpt-4o-mini")
    prompt = (
        "You are assisting with preliminary gemological and mineral specimen observation. "
        "Describe only visible properties such as apparent colour, transparency, lustre, visible habit, "
        "banding, inclusions, and image limitations. Give up to five plausible mineral or gem candidates "
        "with brief reasons and explicitly state that these are visual hypotheses, not confirmed identification. "
        "Do not claim to determine hardness, specific gravity, refractive index, treatments, origin, value, "
        "or authenticity from the photo. Recommend appropriate physical tests and a qualified laboratory "
        "for consequential decisions. If the image is unclear or not a specimen, say so. Use concise headings."
    )
    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": "Be scientifically cautious. Never present image-only gem guesses as verified facts."},
            {"role": "user", "content": [
                {"type": "text", "text": prompt},
                {"type": "image_url", "image_url": {"url": image_data_url, "detail": "high"}},
            ]},
        ],
        "max_tokens": 700,
        "temperature": 0.2,
    }

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                json=payload,
            )
        if response.status_code >= 400:
            # Do not expose provider response bodies or credentials to the client.
            if response.status_code in (401, 403):
                raise HTTPException(status_code=502, detail="The configured AI provider key was rejected. Check the server-side Vercel environment variable.")
            raise HTTPException(status_code=502, detail=f"AI provider request failed (HTTP {response.status_code}). Check the provider account and model configuration.")
        result = response.json()
        choices = result.get("choices") or []
        message = choices[0].get("message", {}) if choices else {}
        analysis = message.get("content")
        if not isinstance(analysis, str) or not analysis.strip():
            raise HTTPException(status_code=502, detail="The AI provider returned no readable analysis.")
        return {
            "ok": True,
            "model": model,
            "analysis": analysis.strip(),
            "disclaimer": "Preliminary visual guidance only. Confirm with physical gemological tests and a qualified laboratory; this is not a certificate or proof of authenticity.",
        }
    except HTTPException:
        raise
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="The AI vision service timed out. Try again with a smaller image.")
    except httpx.HTTPError:
        raise HTTPException(status_code=502, detail="Could not reach the AI vision provider. Try again later.")
