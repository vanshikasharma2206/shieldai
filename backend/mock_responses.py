"""
Mock fallback responses for demo mode.
When DEMO_MODE=true in .env, these are returned instead of calling Claude API.
This ensures the demo NEVER breaks during judging, even if API is slow or key missing.
"""

MOCK_SCAM_RESULT_HIGH = {
    "verdict": "SCAM",
    "confidence": 97,
    "pattern_matched": "Digital Arrest Scam",
    "severity": "CRITICAL",
    "red_flags": [
        "Impersonation of CBI officer — a government agency",
        "Claims victim is 'under digital arrest' — not a legal concept",
        "Demand to stay on call continuously — isolation tactic",
        "Secrecy demand: 'do not tell family' — psychological control",
        "Money transfer request framed as 'verification deposit'",
        "Threat of legal consequence to create fear and urgency"
    ],
    "reasoning": (
        "This transcript matches the Digital Arrest Scam pattern with 97% confidence. "
        "The caller impersonates a CBI officer and falsely claims the victim is 'under digital arrest', "
        "a term with no legal basis used exclusively by scammers. "
        "Six distinct red flags are present simultaneously — this is a textbook industrialised fraud operation."
    ),
    "advisory_english": "End this call immediately. Do not transfer any money. CBI does not conduct arrests over phone calls.",
    "advisory_hindi": "तुरंत यह कॉल काटें। कोई भी पैसा ट्रांसफर न करें। CBI फ़ोन पर गिरफ्तारी नहीं करती।"
}

MOCK_SCAM_RESULT_LEGIT = {
    "verdict": "LEGIT",
    "confidence": 91,
    "pattern_matched": None,
    "severity": None,
    "red_flags": [],
    "reasoning": (
        "This appears to be a legitimate bank communication. "
        "No coercive language, OTP requests, or money transfer demands are present. "
        "The caller explicitly states they will not ask for OTP — a hallmark of genuine bank communications."
    ),
    "advisory_english": "This appears to be a legitimate call. No immediate action needed, but never share OTPs.",
    "advisory_hindi": "यह एक वैध कॉल प्रतीत होती है। कोई तत्काल कार्रवाई आवश्यक नहीं है, लेकिन कभी OTP साझा न करें।"
}

MOCK_NETWORK_FOUND = {
    "found": True,
    "cluster_id": "CL001",
    "cluster_name": "Operation CBI Ghost",
    "risk_score": 0.97,
    "cluster_size": 7,
    "total_victims": 47,
    "estimated_fraud_amount": "₹1,24,00,000",
    "active_since": "2024-03",
    "nodes": [
        {"id": "9876543210", "type": "scammer", "risk": 0.97, "label": "Primary Scammer", "calls_made": 234, "state": "Jharkhand"},
        {"id": "9812345678", "type": "scammer", "risk": 0.91, "label": "Co-conspirator", "calls_made": 187, "state": "West Bengal"},
        {"id": "mule1@paytm", "type": "mule", "risk": 0.82, "label": "Money Mule #1", "amount_received_inr": 450000},
        {"id": "mule2@phonepe", "type": "mule", "risk": 0.76, "label": "Money Mule #2", "amount_received_inr": 320000},
        {"id": "victim_001", "type": "victim", "risk": 0.0, "label": "Victim — Delhi", "amount_lost_inr": 85000},
        {"id": "victim_002", "type": "victim", "risk": 0.0, "label": "Victim — Mumbai", "amount_lost_inr": 150000},
        {"id": "victim_003", "type": "victim", "risk": 0.0, "label": "Victim — Hyderabad", "amount_lost_inr": 60000}
    ],
    "edges": [
        {"from": "9876543210", "to": "victim_001", "label": "47 min call", "type": "call"},
        {"from": "9876543210", "to": "victim_002", "label": "3.2 hr call", "type": "call"},
        {"from": "9812345678", "to": "victim_003", "label": "1.8 hr call", "type": "call"},
        {"from": "victim_001", "to": "mule1@paytm", "label": "₹85,000 UPI", "type": "transaction"},
        {"from": "victim_002", "to": "mule1@paytm", "label": "₹1,50,000 UPI", "type": "transaction"},
        {"from": "victim_003", "to": "mule2@phonepe", "label": "₹60,000 UPI", "type": "transaction"},
        {"from": "mule1@paytm", "to": "9876543210", "label": "Cash withdrawal", "type": "transaction"},
        {"from": "mule2@phonepe", "to": "9812345678", "label": "Cash withdrawal", "type": "transaction"}
    ]
}

MOCK_NETWORK_CLEAN = {
    "found": False,
    "risk_score": 0.03,
    "cluster_id": None,
    "cluster_name": None,
    "cluster_size": 1,
    "total_victims": 0,
    "estimated_fraud_amount": "₹0",
    "active_since": None,
    "nodes": [{"id": "9999000000", "type": "unknown", "risk": 0.03, "label": "No known fraud association"}],
    "edges": []
}

MOCK_ADVISORY_HIGH = {
    "threat_level": "HIGH",
    "threat_level_color": "#EF4444",
    "summary_english": (
        "ShieldAI has detected an active digital arrest scam attempt. "
        "This is a coordinated fraud operation — the caller is not from CBI and you are not under any legal arrest. "
        "End all contact immediately and preserve evidence for complaint filing."
    ),
    "summary_hindi": (
        "ShieldAI ने एक सक्रिय डिजिटल गिरफ्तारी घोटाले का पता लगाया है। "
        "यह एक संगठित धोखाधड़ी है — कॉल करने वाला CBI से नहीं है और आप किसी कानूनी गिरफ्तारी में नहीं हैं। "
        "तुरंत सभी संपर्क बंद करें और शिकायत दर्ज करने के लिए सबूत संरक्षित करें।"
    ),
    "immediate_actions": [
        "Hang up immediately — do not stay on the call",
        "Do NOT transfer any money under any circumstances",
        "Screenshot or record the call details as evidence",
        "File a complaint at cybercrime.gov.in right now",
        "Call National Cyber Crime Helpline: 1930"
    ],
    "immediate_actions_hindi": [
        "तुरंत फ़ोन काटें — कॉल पर न रहें",
        "किसी भी परिस्थिति में पैसे ट्रांसफर न करें",
        "सबूत के तौर पर कॉल विवरण का स्क्रीनशॉट लें",
        "अभी cybercrime.gov.in पर शिकायत दर्ज करें",
        "राष्ट्रीय साइबर अपराध हेल्पलाइन: 1930"
    ],
    "summary_tamil": "ShieldAI ஒரு செயலில் உள்ள டிஜிட்டல் கைது மோசடியை கண்டறிந்தது. இது ஒரு ஒருங்கிணைந்த மோசடி. உடனடியாக அனைத்து தொடர்புகளையும் நிறுத்துங்கள்.",
    "summary_bengali": "ShieldAI একটি সক্রিয় ডিজিটাল গ্রেপ্তার স্ক্যাম সনাক্ত করেছে। এটি একটি সমন্বিত জালিয়াতি। অবিলম্বে সমস্ত যোগাযোগ বন্ধ করুন।",
    "immediate_actions_tamil": [
        "உடனடியாக ஃபோனை வெட்டுங்கள்",
        "எந்த பணத்தையும் மாற்றாதீர்கள்",
        "cybercrime.gov.in இல் புகார் அளிக்கவும்",
        "தேசிய சைபர் குற்ற உதவி எண்: 1930"
    ],
    "immediate_actions_bengali": [
        "অবিলম্বে ফোন কেটে দিন",
        "কোনো অর্থ স্থানান্তর করবেন না",
        "cybercrime.gov.in-এ অভিযোগ দায়ের করুন",
        "জাতীয় সাইবার ক্রাইম হেল্পলাইন: 1930"
    ],
    "report_url": "https://cybercrime.gov.in",
    "helpline": "1930",
    "helpline_label": "National Cyber Crime Helpline",
    "evidence_to_preserve": [
        "Phone number or caller ID of the scammer",
        "Screenshot of any UPI ID or account number shared",
        "Recording or transcript of the call if available",
        "Any WhatsApp messages or documents sent by the caller"
    ]
}

MOCK_ADVISORY_SAFE = {
    "threat_level": "SAFE",
    "threat_level_color": "#22C55E",
    "summary_english": "No threats detected across all analysis channels. This appears to be a legitimate interaction. Continue with standard caution.",
    "summary_hindi": "सभी विश्लेषण चैनलों में कोई खतरा नहीं पाया गया। यह एक वैध इंटरैक्शन प्रतीत होती है।",
    "immediate_actions": ["No immediate action required", "Continue with standard precautions", "Never share OTPs with anyone"],
    "immediate_actions_hindi": ["कोई तत्काल कार्रवाई आवश्यक नहीं", "सामान्य सावधानी बरतें", "कभी भी OTP किसी के साथ साझा न करें"],
    "summary_tamil": "ShieldAI ஒரு செயலில் உள்ள டிஜிட்டல் கைது மோசடியை கண்டறிந்தது. இது ஒரு ஒருங்கிணைந்த மோசடி. உடனடியாக அனைத்து தொடர்புகளையும் நிறுத்துங்கள்.",
    "summary_bengali": "ShieldAI একটি সক্রিয় ডিজিটাল গ্রেপ্তার স্ক্যাম সনাক্ত করেছে। এটি একটি সমন্বিত জালিয়াতি। অবিলম্বে সমস্ত যোগাযোগ বন্ধ করুন।",
    "immediate_actions_tamil": [
        "உடனடியாக ஃபோனை வெட்டுங்கள்",
        "எந்த பணத்தையும் மாற்றாதீர்கள்",
        "cybercrime.gov.in இல் புகார் அளிக்கவும்",
        "தேசிய சைபர் குற்ற உதவி எண்: 1930"
    ],
    "immediate_actions_bengali": [
        "অবিলম্বে ফোন কেটে দিন",
        "কোনো অর্থ স্থানান্তর করবেন না",
        "cybercrime.gov.in-এ অভিযোগ দায়ের করুন",
        "জাতীয় সাইবার ক্রাইম হেল্পলাইন: 1930"
    ],
    "report_url": "https://cybercrime.gov.in",
    "helpline": "1930",
    "helpline_label": "National Cyber Crime Helpline",
    "evidence_to_preserve": []
}
