"""
ShieldAI End-to-End Integration Test
Tests the complete pipeline: orchestrator → all agents → advisory → evidence

Run with: python test_e2e.py
(Backend does NOT need to be running — tests agent logic directly)
"""
import asyncio
import json
import sys
import os
import time

sys.path.insert(0, os.path.dirname(__file__))

# Force demo mode so no API key needed
os.environ['DEMO_MODE'] = 'true'
os.environ['ANTHROPIC_API_KEY'] = 'test-key'

from dotenv import load_dotenv
load_dotenv()

passed = 0
failed = 0
timings = {}

def ok(name, condition, detail=''):
    global passed, failed
    if condition:
        print(f'  ✅ {name}' + (f' — {detail}' if detail else ''))
        passed += 1
    else:
        print(f'  ❌ {name}' + (f' — {detail}' if detail else ''))
        failed += 1
    return condition


async def test_scam_classifier():
    print('\n[1] Scam Classifier Agent')
    from agents.scam_classifier import run_scam_classifier

    # Test 1: Digital arrest scam
    t0 = time.time()
    r = await run_scam_classifier(
        'Main CBI officer hoon. Aap digital arrest mein hain. 50000 rupaye transfer karein.'
    )
    timings['scam_arrest'] = round((time.time() - t0) * 1000)
    ok('Digital arrest → SCAM', r['verdict'] == 'SCAM', f"verdict={r['verdict']}, conf={r['confidence']}%")
    ok('Confidence > 80', r['confidence'] > 80, f"{r['confidence']}%")
    ok('Has red_flags', len(r.get('red_flags', [])) > 0, f"{len(r.get('red_flags',[]))} flags")
    ok('Has Hindi advisory', bool(r.get('advisory_hindi')), r.get('advisory_hindi','')[:30])
    ok('Has English advisory', bool(r.get('advisory_english')))
    ok('Has pattern_matched', bool(r.get('pattern_matched')), r.get('pattern_matched'))

    # Test 2: Legitimate call
    r2 = await run_scam_classifier(
        'Hello from HDFC Bank. Your credit card payment of Rs 3450 is due. We never ask for OTP.'
    )
    ok('Legit HDFC call → LEGIT', r2['verdict'] == 'LEGIT', f"verdict={r2['verdict']}, conf={r2['confidence']}%")
    ok('Legit has no red flags', len(r2.get('red_flags', [])) == 0, f"{len(r2.get('red_flags',[]))} flags")


async def test_fraud_network():
    print('\n[2] Fraud Network Agent')
    from agents.fraud_network import run_fraud_network

    # Test 1: Known scammer
    t0 = time.time()
    r = await run_fraud_network('9876543210')
    timings['network_found'] = round((time.time() - t0) * 1000)
    ok('Known scammer → found=True', r['found'] == True)
    ok('Has cluster_name', bool(r.get('cluster_name')), r.get('cluster_name'))
    ok('Has total_victims > 0', r.get('total_victims', 0) > 0, str(r.get('total_victims')))
    ok('Has nodes list', len(r.get('nodes', [])) > 0, f"{len(r.get('nodes',[]))} nodes")
    ok('Has edges list', len(r.get('edges', [])) > 0, f"{len(r.get('edges',[]))} edges")
    ok('Risk score > 0.8', r.get('risk_score', 0) > 0.8, str(r.get('risk_score')))

    # Test 2: KYC fraudster
    r2 = await run_fraud_network('9123456789')
    ok('KYC fraudster found', r2['found'] == True, r2.get('cluster_name'))

    # Test 3: Investment ring
    r3 = await run_fraud_network('9988776655')
    ok('Investment ring found', r3['found'] == True, r3.get('cluster_name'))

    # Test 4: Clean number
    r4 = await run_fraud_network('9999000000')
    ok('Clean number → found=False', r4['found'] == False)
    ok('Clean risk < 0.1', r4.get('risk_score', 1) < 0.1, str(r4.get('risk_score')))

    # Test 5: Unknown UPI
    r5 = await run_fraud_network('unknown@upi')
    ok('Unknown UPI → found=False', r5['found'] == False)


async def test_advisory():
    print('\n[3] Advisory Agent')
    from agents.advisory import run_advisory_agent

    # Test 1: HIGH threat (scam + network)
    scam_r = {'verdict': 'SCAM', 'confidence': 97, 'pattern_matched': 'Digital Arrest', 'severity': 'CRITICAL'}
    network_r = {'found': True, 'risk_score': 0.97, 'cluster_name': 'Op CBI Ghost'}

    t0 = time.time()
    r = await run_advisory_agent(scam_r, network_r, None)
    timings['advisory_high'] = round((time.time() - t0) * 1000)

    ok('HIGH threat → threat_level=HIGH', r['threat_level'] == 'HIGH', r['threat_level'])
    ok('Has threat_level_color', bool(r.get('threat_level_color')))
    ok('Has summary_english', bool(r.get('summary_english')))
    ok('Has summary_hindi', bool(r.get('summary_hindi')))
    ok('Has immediate_actions', len(r.get('immediate_actions', [])) > 0)
    ok('Has immediate_actions_hindi', len(r.get('immediate_actions_hindi', [])) > 0)
    ok('Has report_url', 'cybercrime.gov.in' in r.get('report_url', ''))
    ok('Has helpline 1930', r.get('helpline') == '1930')

    # Test 2: SAFE (legit call, no network match)
    r2 = await run_advisory_agent(
        {'verdict': 'LEGIT', 'confidence': 91},
        {'found': False, 'risk_score': 0.03},
        None
    )
    ok('SAFE inputs → threat_level=SAFE', r2['threat_level'] == 'SAFE', r2['threat_level'])


async def test_orchestrator():
    print('\n[4] LangGraph Orchestrator — Full Pipeline')
    from orchestrator import shield_graph, ShieldState
    from datetime import datetime

    state: ShieldState = {
        'text_input': 'Main CBI hoon. Digital arrest mein hain. Paise transfer karo.',
        'identifier_input': '9876543210',
        'image_input': None,
        'scam_result': None,
        'network_result': None,
        'counterfeit_result': None,
        'advisory_result': None,
        'processing_time_ms': None,
        'timestamp': datetime.utcnow().isoformat(),
        'agents_run': []
    }

    t0 = time.time()
    final = await shield_graph.ainvoke(state)
    elapsed = round((time.time() - t0) * 1000)
    timings['full_pipeline'] = elapsed

    ok('Pipeline completes without error', final is not None)
    ok('scam_result populated', final.get('scam_result') is not None)
    ok('network_result populated', final.get('network_result') is not None)
    ok('advisory_result populated', final.get('advisory_result') is not None)
    ok('Scam detected in full pipeline', final['scam_result']['verdict'] == 'SCAM',
       f"verdict={final['scam_result']['verdict']}")
    ok('Network match in full pipeline', final['network_result']['found'] == True,
       f"found={final['network_result']['found']}")
    ok('Advisory is HIGH', final['advisory_result']['threat_level'] == 'HIGH',
       f"level={final['advisory_result']['threat_level']}")
    ok(f'Pipeline time < 5000ms', elapsed < 5000, f'{elapsed}ms')
    print(f'  ⏱  Full pipeline: {elapsed}ms')


async def test_evidence_generator():
    print('\n[5] Evidence Generator')
    from evidence_generator import generate_evidence_package

    mock_result = {
        'scam_result': {
            'verdict': 'SCAM', 'confidence': 97,
            'pattern_matched': 'Digital Arrest Scam', 'severity': 'CRITICAL',
            'red_flags': ['CBI impersonation', 'Money transfer demand'],
            'reasoning': 'Clear digital arrest scam pattern.'
        },
        'network_result': {
            'found': True, 'cluster_name': 'Operation CBI Ghost',
            'total_victims': 47, 'estimated_fraud_amount': '₹1.24Cr',
            'active_since': '2024-03', 'risk_score': 0.97,
            'nodes': [{'id': '9876543210'}]
        },
        'advisory_result': {
            'threat_level': 'HIGH',
            'immediate_actions': ['Hang up', 'Do not transfer money']
        },
        'timestamp': '2026-06-24T00:00:00',
        'processing_time_ms': 1240
    }

    pkg = generate_evidence_package(mock_result)
    ok('Package has version', pkg.get('evidence_package_version') == '1.0')
    ok('Package has incident_summary', 'incident_summary' in pkg)
    ok('Threat level preserved', pkg['incident_summary']['threat_level'] == 'HIGH')
    ok('AI verdict preserved', pkg['incident_summary']['ai_verdict'] == 'SCAM')
    ok('Network intelligence', pkg['network_intelligence']['fraud_network_match'] == True)
    ok('Has 4 legal references', len(pkg.get('legal_references', [])) == 4)
    ok('Has reporting_channels', 'reporting_channels' in pkg)
    ok('Has cybercrime.gov.in', 'cybercrime.gov.in' in pkg['reporting_channels']['primary'])
    ok('Has 1930 helpline', pkg['reporting_channels']['helpline'] == '1930')
    ok('Package is JSON-serialisable', bool(json.dumps(pkg)))


async def test_mock_data():
    print('\n[6] Mock Data Integrity')

    with open('mock_data/fraud_network.json') as f:
        data = json.load(f)

    ok('Has clusters array', 'clusters' in data)
    ok('Has 3 clusters', len(data['clusters']) == 3)

    for cluster in data['clusters']:
        ok(f'{cluster["cluster_id"]} has nodes', len(cluster.get('nodes', [])) > 0)
        ok(f'{cluster["cluster_id"]} has edges', len(cluster.get('edges', [])) > 0)
        ok(f'{cluster["cluster_id"]} has identifiers', len(cluster.get('identifiers', [])) > 0)

    with open('mock_data/scam_transcripts.json') as f:
        transcripts = json.load(f)
    ok('Has 5 transcripts', len(transcripts) == 5)
    ok('Has 1 legit transcript', any(t['expected_verdict'] == 'LEGIT' for t in transcripts))
    ok('Has CRITICAL scam', any(t['expected_verdict'] == 'SCAM' for t in transcripts))


async def main():
    print('\n🛡️  ShieldAI End-to-End Integration Test')
    print('=' * 52)
    print('  Mode: DEMO (no API key required)')

    await test_mock_data()
    await test_scam_classifier()
    await test_fraud_network()
    await test_advisory()
    await test_orchestrator()
    await test_evidence_generator()

    print('\n' + '=' * 52)
    total = passed + failed
    print(f'Results: {passed}/{total} passed {"🎉" if failed == 0 else "⚠️"}')

    if timings:
        print('\n⏱  Timings:')
        for k, v in timings.items():
            print(f'  {k}: {v}ms')

    if failed > 0:
        print(f'\n❌ {failed} tests failed')
        sys.exit(1)
    else:
        print('\n✅ All tests passed — ShieldAI is ready to submit!')


if __name__ == '__main__':
    asyncio.run(main())
