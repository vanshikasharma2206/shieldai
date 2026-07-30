# ShieldAI — Detailed Submission Document
## ET AI Hackathon 2026 | Problem Statement 6: Digital Public Safety

---

## 1. Executive Summary

ShieldAI is an AI-powered Digital Public Safety platform that detects and responds to India's fastest-growing crimes — digital arrest scams, fraud networks, and counterfeit currency — in under 10 seconds.

**The single sentence:** "Without ShieldAI — 3 hours on the phone, ₹50,000 gone, psychological trauma. With ShieldAI — 8 seconds. Safe."

---

## 2. Problem by Numbers

| Metric | Value | Source |
|--------|-------|--------|
| Cybercrime complaints (2023) | 1.14 million | MHA |
| YoY increase | +60% | NCRB |
| Digital arrest losses (9mo 2024) | ₹1,776 crore | MHA |
| Average loss per victim | ₹2.5 lakh | CyberDost |
| FICN seizures | Record high | RBI 2025 |

---

## 3. Architecture

```
React Frontend
     │ HTTP/Multipart
FastAPI Backend
     │ LangGraph ainvoke
LangGraph Orchestrator (ShieldState TypedDict)
     ├── Agent 1: Scam Classifier (Claude Sonnet 4.6)    ┐
     ├── Agent 2: Fraud Network Graph (JSON DB)          ├── asyncio.gather PARALLEL
     └── Agent 3: Counterfeit Detector (OpenCV)         ┘
          │ All 3 complete
     Agent 4: Citizen Advisory AI (Claude Sonnet 4.6)
          │
     Unified JSON → React rendering
```

**Key:** Agents 1, 2, 3 run in TRUE PARALLEL via `asyncio.gather`. Verifiably multi-agent, not sequential.

---

## 4. Agent Details

### Agent 1 — Scam Classifier
- Model: claude-sonnet-4-6
- Detects 6 scam patterns, 8+ red flag signals
- Output: SCAM/LEGIT/SUSPICIOUS + confidence + Hindi advisory
- Tested on legit HDFC calls → correctly returns LEGIT (91% confidence)

### Agent 2 — Fraud Network
- Input: Phone number or UPI ID
- Database: 3 fraud clusters, 14 nodes (expandable to real NCRB data)
- Output: Cluster match, victim count, estimated fraud, vis-network graph

### Agent 3 — Counterfeit Detector
- 5-check OpenCV pipeline: security thread, color profile, serial number, microprint, watermark
- Output: GENUINE/UNCERTAIN/SUSPECT + anomaly heatmap image overlay

### Agent 4 — Citizen Advisory AI
- Synthesizes all 3 outputs
- Threat levels: HIGH / MEDIUM / LOW / SAFE
- Full bilingual output: Hindi (Devanagari) + English
- Rule-based fallback — never crashes even if Claude API unavailable

---

## 5. Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, Vite, Tailwind CSS, vis-network |
| Backend | FastAPI, Python 3.12, asyncio |
| Orchestration | LangGraph |
| LLM | Claude Sonnet 4.6 |
| CV | OpenCV |
| Deploy | Docker, docker-compose |

---

## 6. Judging Criteria Mapping

**Innovation (25%):** True parallel multi-agent, 3 AI modalities (NLP + Graph + CV), Hindi advisory, animated fraud graph, OpenCV heatmap, LangGraph typed state machine

**Business Impact (25%):** At 1M users, 5% detection = ₹19Cr/month protected. Evidence package enables prosecution. Bilingual reaches most at-risk victims.

**Technical Excellence (20%):** asyncio.gather with return_exceptions, TypedDict state, OpenCV pipeline, structured JSON prompting, Pydantic validation, graceful fallback

**Scalability (15%):** Stateless agents, Redis-ready DB, Docker, DEMO_MODE for zero-dependency environments

**User Experience (15%):** Mobile-first, EN/हिं toggle, animated threat pulse, one-tap filing + helpline, pre-loaded demo

---

## 7. Quick Start

```bash
# Backend
cd backend && cp .env.example .env
# Set ANTHROPIC_API_KEY in .env
pip install -r requirements.txt && python main.py

# Frontend (new terminal)
cd frontend && npm install && npm run dev
```

Open: http://localhost:5173

**Zero setup:** Open `standalone-demo.html` in any browser — no server needed.

**No API key:** Set `DEMO_MODE=true` in `backend/.env`

---

## 8. Files Delivered

- `standalone-demo.html` — works in browser, zero setup
- `presentation.html` — 14-slide deck with keyboard navigation  
- `architecture-diagram.html` — interactive system diagram
- `demo-script.md` — word-for-word script + judge Q&A prep
- `backend/` — FastAPI + LangGraph + 4 agents
- `frontend/` — React + 9 components + 4 pages
- `docker-compose.yml` — one-command deployment

---

*ShieldAI · ET AI Hackathon 2026 · helpline 1930 · cybercrime.gov.in*
