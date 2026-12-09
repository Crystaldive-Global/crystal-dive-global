import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Crystaldive Global")

# Configure comma-separated trusted frontend origins in CORS_ORIGINS.
# Do not use wildcard origins together with credentialed browser requests.
_default_origins = "https://crystal-dive-global.vercel.app"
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

@app.get("/")
def root():
    return {"message": "Crystaldive Global API is running"}

@app.get("/health")
def health():
    return {"status": "ok", "app": "Crystaldive Global"}
