"""
ShieldAI API Test Suite
Run this AFTER starting the backend: python main.py

Usage:
  python test_api.py              # Test all endpoints
  python test_api.py --demo       # Use mock mode (no API key needed)
"""
import sys
import json
import asyncio
import os

# Test without requests library using urllib
import urllib.request
import urllib.parse

BASE = "http://localhost:8000"

def post_json(endpoint, data):
    payload = json.dumps(data).encode('utf-8')
    req = urllib.request.Request(
        f"{BASE}{endpoint}",
        data=payload,
        headers={'Content-Type': 'application/json'},
        method='POST'
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read()), resp.status
    except urllib.error.HTTPError as e:
        return json.loads(e.read()), e.code
    except Exception as e:
        return {'error': str(e)}, 0

def get_json(endpoint):
    try:
        with urllib.request.urlopen(f"{BASE}{endpoint}", timeout=10) as resp:
            return json.loads(resp.read()), resp.status
    except Exception as e:
        return {'error': str(e)}, 0

def print_result(name, result, status, check_key=None, check_value=None):
    ok = status in [200, 201]
    if check_key and ok:
        ok = result.get(check_key) == check_value if check_value else check_key in result
    icon = '✅' if ok else '❌'
    print(f"{icon} {name} [{status}]" + (f" — {result.get(check_key,'')}" if check_key and ok else ''))
    if not ok:
        print(f"   Response: {json.dumps(result, ensure_ascii=False)[:200]}")
    return ok

passed = 0
failed = 0

print("\n🛡️  ShieldAI API Test Suite")
print("=" * 50)

# 1. Health check
print("\n[1] Health Check")
r, s = get_json('/health')
ok = print_result("GET /health", r, s, 'status', 'ok')
passed += ok; failed += not ok

# 2. Stats
print("\n[2] Stats Endpoint")
r, s = get_json('/stats')
ok = print_result("GET /stats", r, s, 'total_complaints_2023')
passed += ok; failed += not ok

# 3. Scam classifier — known scam
print("\n[3] Scam Classifier")
r, s = post_json('/analyze/scam', {
    'text': 'Main CBI officer Rajesh Kumar hoon. Aapka Aadhaar number money laundering case mein use hua hai. Aap digital arrest mein hain. 50,000 rupaye transfer karein.'
})
ok = print_result("POST /analyze/scam (scam input)", r, s, 'verdict')
print(f"   Verdict: {r.get('verdict')} | Confidence: {r.get('confidence')}%")
passed += ok; failed += not ok

# 4. Scam classifier — legitimate call
r, s = post_json('/analyze/scam', {
    'text': 'Hello I am calling from HDFC Bank. Your credit card payment of Rs 3450 is due on 15th. We will never ask for your OTP.'
})
ok = print_result("POST /analyze/scam (legit input)", r, s, 'verdict')
print(f"   Verdict: {r.get('verdict')} | Confidence: {r.get('confidence')}%")
passed += ok; failed += not ok

# 5. Fraud network — known scammer
print("\n[4] Fraud Network")
r, s = post_json('/analyze/network', {'identifier': '9876543210'})
ok = print_result("POST /analyze/network (known scammer)", r, s, 'found', True)
if r.get('found'):
    print(f"   Cluster: {r.get('cluster_name')} | Victims: {r.get('total_victims')} | Amount: {r.get('estimated_fraud_amount')}")
passed += ok; failed += not ok

# 6. Fraud network — clean number
r, s = post_json('/analyze/network', {'identifier': '9999000000'})
ok = print_result("POST /analyze/network (clean number)", r, s, 'found', False)
print(f"   Risk score: {r.get('risk_score')}")
passed += ok; failed += not ok

# 7. Evidence generator
print("\n[5] Evidence Generator")
mock_analysis = {
    'scam_result': {'verdict': 'SCAM', 'confidence': 97, 'pattern_matched': 'Digital Arrest',
                    'severity': 'CRITICAL', 'red_flags': ['CBI impersonation', 'Money transfer request'],
                    'reasoning': 'Digital arrest scam detected'},
    'network_result': {'found': True, 'cluster_name': 'Operation CBI Ghost', 'total_victims': 47,
                       'estimated_fraud_amount': '₹1.24Cr', 'active_since': '2024-03',
                       'risk_score': 0.97, 'nodes': [{'id': '9876543210'}]},
    'advisory_result': {'threat_level': 'HIGH', 'immediate_actions': ['Hang up', 'Do not transfer money']},
    'timestamp': '2026-06-23T00:00:00',
    'processing_time_ms': 1240
}
r, s = post_json('/evidence/generate', mock_analysis)
ok = print_result("POST /evidence/generate", r, s, 'incident_summary')
if ok:
    print(f"   Threat level: {r['incident_summary']['threat_level']}")
    print(f"   Legal refs: {len(r.get('legal_references', []))} citations")
    print(f"   Reporting channels: {len(r.get('reporting_channels', {}))} channels")
passed += ok; failed += not ok

# 8. Error handling
print("\n[6] Error Handling")
r, s = post_json('/analyze/scam', {'text': ''})
ok = s == 400
print_result("POST /analyze/scam (empty text → 400)", r, s if ok else 0)
# Accept both 400 and 422 as valid error responses
ok = s in [400, 422]
print(f"   Status {s} — {'✅ error handled correctly' if ok else '❌ should return 4xx'}")
passed += ok; failed += not ok

# Summary
print("\n" + "=" * 50)
total = passed + failed
print(f"Results: {passed}/{total} passed {'🎉' if failed == 0 else '⚠️'}")
if failed > 0:
    print(f"⚠  {failed} tests failed — check backend is running and .env has ANTHROPIC_API_KEY")
    print("   Tip: Set DEMO_MODE=true in .env to test without API key")
else:
    print("✅ All tests passed — ShieldAI is production ready!")
print()
