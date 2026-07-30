import anthropic
import json
import re
import os

DEMO_MODE = os.getenv("DEMO_MODE", "false").lower() == "true"
client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY", "dummy"))

# Feature 6: Multi-language — 4 languages now (EN, HI, TA, BN)
ADVISORY_SYSTEM_PROMPT = """You are ShieldAI's Citizen Protection Advisor — the final intelligence layer that synthesizes all threat signals and delivers a clear, life-saving advisory to an Indian citizen who may be under active digital threat right now.

Your tone: calm, authoritative, protective. Like a trusted senior IPS officer who is completely on their side. Never panic them — direct them.

You will receive JSON containing outputs from three specialized agents:
- scam_result: transcript analysis (may be null)
- network_result: fraud network graph data (may be null)
- counterfeit_result: currency note analysis (may be null)

THREAT LEVEL LOGIC — apply this precisely:
- HIGH: scam verdict=SCAM with confidence>70, OR network risk_score>0.8, OR counterfeit verdict=SUSPECT
- MEDIUM: scam verdict=SCAM with confidence<=70, OR scam verdict=SUSPICIOUS, OR network risk_score between 0.5-0.8, OR counterfeit verdict=UNCERTAIN
- LOW: any single weak signal present
- SAFE: all results are LEGIT/GENUINE/not found with low risk

RESPOND IN THIS EXACT JSON — no markdown fences, no preamble:
{
  "threat_level": "HIGH" | "MEDIUM" | "LOW" | "SAFE",
  "threat_level_color": "#EF4444" | "#F59E0B" | "#3B82F6" | "#22C55E",
  "summary_english": "<2-3 sentences. What is happening. What they must do. Calm and clear.>",
  "summary_hindi": "<exact same content in Hindi — proper Devanagari script>",
  "summary_tamil": "<exact same content in Tamil — proper Tamil script>",
  "summary_bengali": "<exact same content in Bengali — proper Bengali script>",
  "immediate_actions": ["<action 1 — most urgent>", "<action 2>", "<action 3>", "<action 4 if needed>"],
  "immediate_actions_hindi": ["<action 1 in Hindi>", "<action 2>", "<action 3>", "<action 4>"],
  "immediate_actions_tamil": ["<action 1 in Tamil>", "<action 2>", "<action 3>", "<action 4>"],
  "immediate_actions_bengali": ["<action 1 in Bengali>", "<action 2>", "<action 3>", "<action 4>"],
  "report_url": "https://cybercrime.gov.in",
  "helpline": "1930",
  "helpline_label": "National Cyber Crime Helpline",
  "evidence_to_preserve": ["<item 1>", "<item 2>", "<item 3>"]
}"""


async def run_advisory_agent(
    scam_result: dict | None,
    network_result: dict | None,
    counterfeit_result: dict | None
) -> dict:
    # Demo mode fallback
    if DEMO_MODE:
        import asyncio
        from mock_responses import MOCK_ADVISORY_HIGH, MOCK_ADVISORY_SAFE
        await asyncio.sleep(0.5)
        is_threat = (
            (scam_result and scam_result.get("verdict") == "SCAM") or
            (network_result and network_result.get("found")) or
            (counterfeit_result and counterfeit_result.get("verdict") == "SUSPECT")
        )
        return MOCK_ADVISORY_HIGH if is_threat else MOCK_ADVISORY_SAFE

    # Feature 1: Real Claude API — runs live when DEMO_MODE=false
    try:
        agent_inputs = {
            "scam_result": scam_result,
            "network_result": network_result,
            "counterfeit_result": counterfeit_result
        }

        response = client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=1500,
            system=ADVISORY_SYSTEM_PROMPT,
            messages=[{
                "role": "user",
                "content": f"Synthesize these agent results and generate citizen advisory:\n\n{json.dumps(agent_inputs, indent=2, ensure_ascii=False)}"
            }]
        )

        raw = response.content[0].text.strip()
        raw = re.sub(r"```json|```", "", raw).strip()
        return json.loads(raw)

    except json.JSONDecodeError:
        return _fallback_advisory(scam_result, network_result, counterfeit_result)
    except Exception as e:
        return _fallback_advisory(scam_result, network_result, counterfeit_result)


def _fallback_advisory(scam_result, network_result, counterfeit_result) -> dict:
    """Rule-based fallback — system never crashes."""
    threat_level = "SAFE"
    color = "#22C55E"

    if scam_result and scam_result.get("verdict") == "SCAM":
        conf = scam_result.get("confidence", 0)
        threat_level = "HIGH" if conf > 70 else "MEDIUM"
        color = "#EF4444" if threat_level == "HIGH" else "#F59E0B"
    elif network_result and network_result.get("risk_score", 0) > 0.8:
        threat_level = "HIGH"
        color = "#EF4444"
    elif counterfeit_result and counterfeit_result.get("verdict") == "SUSPECT":
        threat_level = "HIGH"
        color = "#EF4444"

    return {
        "threat_level": threat_level,
        "threat_level_color": color,
        "summary_english": "ShieldAI has analyzed your inputs. If threat level is HIGH or MEDIUM, take immediate action.",
        "summary_hindi": "ShieldAI ने आपके इनपुट का विश्लेषण किया है। यदि खतरा स्तर HIGH है, तो तुरंत कार्रवाई करें।",
        "summary_tamil": "ShieldAI உங்கள் உள்ளீடுகளை பகுப்பாய்வு செய்தது. அச்சுறுத்தல் நிலை HIGH என்றால், உடனடியாக நடவடிக்கை எடுங்கள்.",
        "summary_bengali": "ShieldAI আপনার ইনপুট বিশ্লেষণ করেছে। যদি হুমকির মাত্রা HIGH হয়, তাহলে অবিলম্বে পদক্ষেপ নিন।",
        "immediate_actions": [
            "Do not transfer any money",
            "Hang up or end the call immediately",
            "File a complaint at cybercrime.gov.in",
            "Call National Cyber Crime Helpline: 1930"
        ],
        "immediate_actions_hindi": [
            "कोई भी पैसा ट्रांसफर न करें",
            "तुरंत फ़ोन काटें",
            "cybercrime.gov.in पर शिकायत दर्ज करें",
            "राष्ट्रीय साइबर अपराध हेल्पलाइन: 1930"
        ],
        "immediate_actions_tamil": [
            "எந்த பணத்தையும் மாற்றாதீர்கள்",
            "உடனடியாக அழைப்பை துண்டிக்கவும்",
            "cybercrime.gov.in இல் புகார் அளிக்கவும்",
            "தேசிய சைபர் குற்ற உதவி எண்: 1930"
        ],
        "immediate_actions_bengali": [
            "কোনো অর্থ স্থানান্তর করবেন না",
            "অবিলম্বে কল কেটে দিন",
            "cybercrime.gov.in-এ অভিযোগ দায়ের করুন",
            "জাতীয় সাইবার ক্রাইম হেল্পলাইন: 1930"
        ],
        "report_url": "https://cybercrime.gov.in",
        "helpline": "1930",
        "helpline_label": "National Cyber Crime Helpline",
        "evidence_to_preserve": [
            "Screenshot or recording of the call/message",
            "Phone number or UPI ID of the sender",
            "Any transaction receipts if money was transferred"
        ]
    }
