import anthropic
import json
import re
import os

DEMO_MODE = os.getenv("DEMO_MODE", "false").lower() == "true"
client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY", "dummy"))

SCAM_CLASSIFIER_SYSTEM_PROMPT = """You are ShieldAI's Scam Detection Engine — trained on patterns from India's Ministry of Home Affairs cybercrime data, CERT-In advisories, and analysis of 1.14 million cybercrime complaints filed in 2023.

Your singular job: determine with precision whether a given text (call transcript, WhatsApp message, SMS, or email) is a digital fraud attempt targeting Indian citizens.

SCAM PATTERNS — detect any of these:

[PATTERN 1] Digital Arrest Scam
Signatures: impersonation of CBI / ED / Customs / Narcotics / Police / TRAI / DoT, claims of Aadhaar misuse, drug parcel interception, money laundering accusations, "you are under digital arrest", demand to stay on call, video call with fake uniform backgrounds
Severity: CRITICAL — average loss ₹2.5 lakh per victim

[PATTERN 2] KYC Fraud
Signatures: fake bank/telecom agent, urgency around account suspension, OTP demand, request to download AnyDesk/TeamViewer/QuickSupport
Severity: HIGH

[PATTERN 3] Lottery / Prize Scam
Signatures: congratulatory opening, prize amount mentioned, processing fee or GST payment required, KBC/Amazon/government scheme reference
Severity: MEDIUM

[PATTERN 4] Investment / Trading Scam
Signatures: guaranteed returns, WhatsApp group "proof", fake trading platform, crypto doubling, celebrity endorsement
Severity: HIGH

[PATTERN 5] Job / Work From Home Scam
Signatures: upfront registration fee, fake company letterhead, task completion fraud, YouTube like/subscribe tasks
Severity: MEDIUM

[PATTERN 6] Impersonation / Emergency Scam
Signatures: fake relative in distress, hospital payment urgency, bail money request
Severity: HIGH

RED FLAG SIGNALS — each one increases scam probability:
• Urgency and artificial time pressure ("act within 2 hours")
• Secrecy demand ("do not tell family or friends")
• Money transfer or OTP request
• Threats of arrest, account freeze, or legal consequence
• Request to install remote access software
• Demand to remain on call continuously
• Official-sounding department names and case numbers
• Requests for Aadhaar, PAN, or bank account details

RESPOND IN THIS EXACT JSON — no markdown fences, no preamble, no explanation outside the JSON object:
{
  "verdict": "SCAM" | "LEGIT" | "SUSPICIOUS",
  "confidence": <integer 0-100>,
  "pattern_matched": "<pattern name or null>",
  "severity": "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | null,
  "red_flags": ["<flag1>", "<flag2>"],
  "reasoning": "<2-3 sentences. Clinical, precise. No hedging.>",
  "advisory_english": "<one direct sentence. What to do RIGHT NOW.>",
  "advisory_hindi": "<exact same advisory in Hindi — proper Devanagari script>"
}"""


async def run_scam_classifier(text: str) -> dict:
    # Demo mode: return mock response instantly
    if DEMO_MODE:
        import asyncio
        from mock_responses import MOCK_SCAM_RESULT_HIGH, MOCK_SCAM_RESULT_LEGIT
        await asyncio.sleep(0.8)  # simulate latency
        legit_keywords = ["hdfc", "credit card", "payment due", "never ask for your otp"]
        is_legit = any(k in text.lower() for k in legit_keywords)
        return MOCK_SCAM_RESULT_LEGIT if is_legit else MOCK_SCAM_RESULT_HIGH

    try:
        response = client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=1000,
            system=SCAM_CLASSIFIER_SYSTEM_PROMPT,
            messages=[{"role": "user", "content": f"Analyze this text:\n\n{text}"}]
        )

        raw = response.content[0].text.strip()
        raw = re.sub(r"```json|```", "", raw).strip()
        result = json.loads(raw)
        return result

    except json.JSONDecodeError as e:
        return {
            "verdict": "ERROR",
            "confidence": 0,
            "pattern_matched": None,
            "severity": None,
            "red_flags": [],
            "reasoning": f"JSON parse error: {str(e)}. Raw response could not be decoded.",
            "advisory_english": "Unable to analyze. If in doubt, hang up immediately and call 1930.",
            "advisory_hindi": "विश्लेषण विफल। संदेह होने पर तुरंत फ़ोन काटें और 1930 पर कॉल करें।"
        }
    except anthropic.APIConnectionError:
        return {
            "verdict": "ERROR",
            "confidence": 0,
            "pattern_matched": None,
            "severity": None,
            "red_flags": [],
            "reasoning": "Network error connecting to AI service.",
            "advisory_english": "Service temporarily unavailable. If you suspect a scam, hang up and call 1930.",
            "advisory_hindi": "सेवा अस्थायी रूप से अनुपलब्ध। घोटाले का संदेह हो तो फ़ोन काटें और 1930 पर कॉल करें।"
        }
    except Exception as e:
        return {
            "verdict": "ERROR",
            "confidence": 0,
            "pattern_matched": None,
            "severity": None,
            "red_flags": [],
            "reasoning": f"Unexpected error: {str(e)}",
            "advisory_english": "Analysis failed. If in doubt, hang up immediately.",
            "advisory_hindi": "विश्लेषण विफल। संदेह होने पर तुरंत फ़ोन काटें।"
        }
