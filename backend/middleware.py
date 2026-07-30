"""
ShieldAI — Request Logger + In-Memory Cache
- Logs every analysis with timestamp for demo stats
- Caches fraud network lookups (same number = instant response)
- Rate limiting per IP
"""
import time
import json
from datetime import datetime
from collections import defaultdict
from typing import Optional

# ── In-memory cache ────────────────────────────────────────
_network_cache: dict[str, tuple[dict, float]] = {}
_CACHE_TTL = 300  # 5 minutes

def cache_get(key: str) -> Optional[dict]:
    """Get cached network result if still fresh."""
    if key in _network_cache:
        result, ts = _network_cache[key]
        if time.time() - ts < _CACHE_TTL:
            return result
        del _network_cache[key]
    return None

def cache_set(key: str, value: dict) -> None:
    """Cache a network lookup result."""
    _network_cache[key] = (value, time.time())

def cache_clear() -> int:
    """Clear expired cache entries. Returns count removed."""
    now = time.time()
    expired = [k for k, (_, ts) in _network_cache.items() if now - ts >= _CACHE_TTL]
    for k in expired:
        del _network_cache[k]
    return len(expired)

def cache_stats() -> dict:
    now = time.time()
    fresh = sum(1 for _, ts in _network_cache.values() if now - ts < _CACHE_TTL)
    return {"total": len(_network_cache), "fresh": fresh, "ttl_seconds": _CACHE_TTL}

# ── Request logger ─────────────────────────────────────────
_request_log: list[dict] = []
_MAX_LOG = 500  # keep last 500 entries in memory

def log_request(endpoint: str, inputs: dict, result_summary: dict, duration_ms: int) -> None:
    """Log an analysis request."""
    entry = {
        "timestamp": datetime.utcnow().isoformat(),
        "endpoint": endpoint,
        "inputs": inputs,
        "result": result_summary,
        "duration_ms": duration_ms,
    }
    _request_log.append(entry)
    if len(_request_log) > _MAX_LOG:
        _request_log.pop(0)

def get_recent_logs(n: int = 20) -> list:
    return _request_log[-n:]

def get_log_stats() -> dict:
    if not _request_log:
        return {"total": 0, "scams_detected": 0, "avg_duration_ms": 0}

    scams = sum(1 for r in _request_log
                if r.get("result", {}).get("threat_level") in ["HIGH", "MEDIUM"])
    avg_ms = sum(r.get("duration_ms", 0) for r in _request_log) / len(_request_log)

    return {
        "total_analyses": len(_request_log),
        "scams_detected": scams,
        "detection_rate_pct": round(scams / len(_request_log) * 100, 1) if _request_log else 0,
        "avg_duration_ms": round(avg_ms, 1),
        "cache_stats": cache_stats(),
    }

# ── Rate limiter ───────────────────────────────────────────
_rate_limits: dict[str, list[float]] = defaultdict(list)
_RATE_WINDOW = 60   # 1 minute window
_RATE_MAX    = 30   # max 30 requests per minute per IP

def check_rate_limit(ip: str) -> tuple[bool, int]:
    """
    Returns (allowed, requests_remaining).
    Cleans old entries automatically.
    """
    now = time.time()
    cutoff = now - _RATE_WINDOW

    # Clean old requests
    _rate_limits[ip] = [ts for ts in _rate_limits[ip] if ts > cutoff]

    count = len(_rate_limits[ip])
    if count >= _RATE_MAX:
        return False, 0

    _rate_limits[ip].append(now)
    return True, _RATE_MAX - count - 1
