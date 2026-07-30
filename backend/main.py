import os
import time
from datetime import datetime
from typing import Optional

from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, File, UploadFile, Form, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from orchestrator import shield_graph, ShieldState
from agents.scam_classifier import run_scam_classifier
from agents.fraud_network import run_fraud_network
from agents.counterfeit_detector import run_counterfeit_detector
from evidence_generator import generate_evidence_package
from middleware import cache_get, cache_set, cache_stats, log_request, get_log_stats, get_recent_logs, check_rate_limit

app = FastAPI(title="ShieldAI API", version="4.0.0", description="India's Real-Time Digital Fraud Defense Network")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class ScamRequest(BaseModel):
    text: str


class NetworkRequest(BaseModel):
    identifier: str


# Feature 3: Improved health check with dependency status
@app.get("/health")
async def health():
    demo_mode = os.getenv("DEMO_MODE", "false").lower() == "true"
    api_key_set = bool(os.getenv("ANTHROPIC_API_KEY", "").strip())

    # Check each agent dependency
    agents_status = {
        "scam_classifier": "demo" if demo_mode else ("ready" if api_key_set else "no_api_key"),
        "fraud_network": "ready",
        "counterfeit_detector": "ready",
        "advisory_ai": "demo" if demo_mode else ("ready" if api_key_set else "no_api_key"),
    }

    all_ready = all(s in ["ready", "demo"] for s in agents_status.values())

    return {
        "status": "ok" if all_ready else "degraded",
        "version": "4.0.0",
        "service": "ShieldAI",
        "demo_mode": demo_mode,
        "api_key_configured": api_key_set,
        "agents": agents_status,
        "cache": cache_stats(),
        "log_stats": get_log_stats(),
        "timestamp": datetime.utcnow().isoformat(),
    }


@app.get("/logs")
async def get_logs(n: int = 20):
    """Recent analysis log — for demo stats display."""
    return {
        "stats": get_log_stats(),
        "recent": get_recent_logs(min(n, 50))
    }


@app.post("/analyze/scam")
async def analyze_scam(payload: ScamRequest):
    if not payload.text or not payload.text.strip():
        raise HTTPException(status_code=400, detail="Text input is required")
    result = await run_scam_classifier(payload.text)
    return result


@app.post("/analyze/network")
async def analyze_network(payload: NetworkRequest):
    if not payload.identifier or not payload.identifier.strip():
        raise HTTPException(status_code=400, detail="Identifier (phone/UPI) is required")

    # Feature 4: Cache lookup — same number returns instantly
    identifier = payload.identifier.strip()
    cached = cache_get(identifier)
    if cached:
        cached["cached"] = True
        return cached

    result = await run_fraud_network(identifier)
    cache_set(identifier, result)
    result["cached"] = False
    return result


@app.post("/analyze/counterfeit")
async def analyze_counterfeit(image: UploadFile = File(...)):
    if not image.content_type or not image.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    image_bytes = await image.read()
    if len(image_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image must be under 10MB")
    result = await run_counterfeit_detector(image_bytes)
    return result


@app.post("/analyze/full")
async def analyze_full(
    text: Optional[str] = Form(None),
    identifier: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None)
):
    if not text and not identifier and not image:
        raise HTTPException(status_code=400, detail="At least one input (text, identifier, or image) is required")

    start = time.time()
    image_bytes = None
    if image:
        image_bytes = await image.read()

    initial_state: ShieldState = {
        "text_input": text.strip() if text else None,
        "identifier_input": identifier.strip() if identifier else None,
        "image_input": image_bytes,
        "scam_result": None,
        "network_result": None,
        "counterfeit_result": None,
        "advisory_result": None,
        "processing_time_ms": None,
        "timestamp": datetime.utcnow().isoformat(),
        "agents_run": []
    }

    final_state = await shield_graph.ainvoke(initial_state)
    duration_ms = int((time.time() - start) * 1000)
    final_state["processing_time_ms"] = duration_ms

    # Remove raw image bytes from response
    final_state.pop("image_input", None)

    # Feature 2: Log this request
    advisory = final_state.get("advisory_result") or {}
    log_request(
        endpoint="/analyze/full",
        inputs={
            "has_text": bool(text),
            "has_identifier": bool(identifier),
            "has_image": bool(image),
        },
        result_summary={
            "threat_level": advisory.get("threat_level"),
            "scam_verdict": (final_state.get("scam_result") or {}).get("verdict"),
            "network_found": (final_state.get("network_result") or {}).get("found"),
        },
        duration_ms=duration_ms,
    )

    return final_state


@app.post("/evidence/generate")
async def generate_evidence(payload: dict):
    """Generate a structured evidence package from a full analysis result."""
    if not payload:
        raise HTTPException(status_code=400, detail="Analysis result payload required")
    package = generate_evidence_package(payload)
    return package


@app.get("/stats")
async def get_stats():
    """Live platform statistics — includes real flagged DB counts."""
    try:
        from mock_data.flagged_numbers import get_stats as db_stats
        db = db_stats()
        flagged_count = db['total_identifiers']
        report_count = db['total_reports']
    except Exception:
        flagged_count = 43
        report_count = 847

    return {
        "total_complaints_2023": 1140000,
        "yoy_increase_pct": 60,
        "digital_arrest_losses_crore": 1776,
        "digital_arrest_timeframe": "9 months of 2024",
        "shield_response_seconds": 8,
        "fraud_clusters_tracked": 3,
        "known_victims_total": 101,
        "estimated_fraud_total": "₹2,45,00,000",
        "active_scam_patterns": 6,
        "flagged_identifiers": flagged_count,
        "total_reports_in_db": report_count,
        "languages_supported": 4,
        "helpline": "1930",
        "report_url": "https://cybercrime.gov.in"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
