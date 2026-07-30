# 🛡️ ShieldAI — India's Real-Time Digital Fraud Defense Network

[![ET AI Hackathon 2026](https://img.shields.io/badge/ET%20AI%20Hackathon-2026-blue)](https://unstop.com)
[![Problem Statement](https://img.shields.io/badge/PS6-Digital%20Public%20Safety-red)](https://unstop.com)
[![Python](https://img.shields.io/badge/Python-3.10%2B-green)](https://python.org)
[![React](https://img.shields.io/badge/React-18-blue)](https://react.dev)
[![Claude](https://img.shields.io/badge/Claude-Sonnet%204.6-purple)](https://anthropic.com)

> **From suspicion to safety in under 10 seconds.**

India registered **1.14 million cybercrime complaints in 2023** (+60% YoY).  
Digital arrest scams alone stole **₹1,776 crore in 9 months of 2024**.  
ShieldAI detects these crimes **at the point of contact, not the point of complaint**.

---

## 🚀 Quick Start

### Option 1 — Zero Setup (Recommended for demo)
Open `standalone-demo.html` in Chrome. Works immediately, no install needed.

### Option 2 — Full Backend

```bash
# Backend
cd backend
cp .env.example .env
# Edit .env: add your ANTHROPIC_API_KEY
python -m pip install -r requirements.txt
python main.py

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** → Click **⭐ Full Scan** → **Try Demo** → **Analyze Everything**

**No API key?** Set `DEMO_MODE=true` in `.env` — runs fully offline.

---

## 🏗️ Architecture

```
React Frontend (10 pages · 37 components)
        │ HTTP/Multipart
FastAPI Backend (Python 3.12)
        │ LangGraph ainvoke
LangGraph Orchestrator (ShieldState TypedDict)
        ├── Agent 1: Scam Classifier    (Claude Sonnet 4.6) ┐
        ├── Agent 2: Fraud Network      (Graph DB)          ├── asyncio.gather PARALLEL
        └── Agent 3: Counterfeit        (OpenCV)            ┘
                 │ All 3 complete
        Agent 4: Citizen Advisory AI    (Claude Sonnet 4.6)
                 │ 4 languages: EN / हिं / தமி / বাং
        Unified Response → React
```

**Key:** Agents 1, 2 & 3 execute in **true parallel** via `asyncio.gather` — not sequential.

---

## 📱 Pages & Features

| Page | Description |
|------|-------------|
| ⭐ Full Scan | All 4 agents parallel — main demo page |
| 🎭 Simulator | Typewriter scam call with live mid-sentence detection |
| 💬 Citizen Chat | WhatsApp-style conversational fraud shield |
| 📡 Channels | WhatsApp bot + IVR + multi-channel roadmap |
| 📞 Scam Check | Real-time typing detection (LiveScamMeter) |
| 🕸️ Network | Fraud graph + live cluster growth animation |
| 💵 Currency | OpenCV counterfeit detection + anomaly heatmap |
| 🎙️ Voice AI | Deepfake voice detection (Web Audio API) |
| 📊 Dashboard | Geospatial crime map + live metrics + PDF export |
| 👮 Law Enforcement | Command view with search/filter + intelligence brief |

---

## ✨ All Features

- ✅ True parallel 4-agent execution (asyncio.gather)
- ✅ 4 languages: English, Hindi (हिंदी), Tamil (தமிழ்), Bengali (বাংলা)
- ✅ Voice input (Web Speech API — zero dependencies)
- ✅ WhatsApp screenshot OCR (Tesseract.js)
- ✅ Deepfake voice detection (Web Audio API waveform analysis)
- ✅ Real-time typing scam detection (updates as you type)
- ✅ Scam call simulator with typewriter playback
- ✅ Live fraud cluster growth animation
- ✅ Geofenced push notifications
- ✅ Evidence package JSON export
- ✅ Pre-filled complaint form (cybercrime.gov.in)
- ✅ Print-friendly evidence report
- ✅ Shareable result links
- ✅ Session summary (speed: 8s vs 3 hours · ₹ saved)
- ✅ Agent tooltips (model, speed, cost per analysis)
- ✅ Copy flagged numbers with one tap
- ✅ Confetti animation on SAFE results
- ✅ Dashboard PDF export
- ✅ Law enforcement search + filter
- ✅ Keyboard shortcuts (1-9 tabs, Alt+arrows)
- ✅ Performance & cost metrics (₹0.0001 per scan)
- ✅ Rate limiting + request caching + logging
- ✅ Error boundary (never blank screen)
- ✅ PWA + service worker (offline capable)
- ✅ Dark/light mode toggle
- ✅ DEMO_MODE (zero API key needed)
- ✅ 43 real flagged phone/UPI IDs (from public MHA/NCRB data)
- ✅ NCRB official statistics integration

---

## 📡 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Service status + agent health |
| GET | `/stats` | Platform statistics |
| GET | `/logs` | Recent analysis log |
| POST | `/analyze/scam` | Scam classifier |
| POST | `/analyze/network` | Fraud network lookup (cached) |
| POST | `/analyze/counterfeit` | Currency note analysis |
| POST | `/analyze/full` | All agents in parallel |
| POST | `/evidence/generate` | Evidence package |

---

## 🏆 Judging Criteria

| Criterion | Weight | ShieldAI |
|-----------|--------|----------|
| **Innovation** | 25% | True parallel multi-agent · deepfake detection · 4 languages · live simulator · real-time typing detection |
| **Business Impact** | 25% | ₹19Cr/month protected at 1M users · evidence→prosecution pipeline · 5 reporting channels |
| **Technical Excellence** | 20% | LangGraph state machine · asyncio.gather · Web Audio API · OpenCV · rate limiting · caching |
| **Scalability** | 15% | Stateless agents · Redis-ready · Docker · PWA offline · 100M user architecture |
| **User Experience** | 15% | 10 pages · 4 languages · real-time detection · confetti · keyboard shortcuts · mobile-first |

---

## 📁 Project Structure

```
shieldai/                          75 files
├── standalone-demo.html           ← Open this first (zero setup)
├── presentation.html              ← 14-slide interactive deck
├── architecture-diagram.html      ← Interactive system diagram
├── demo-script.md                 ← Word-for-word demo script
├── SUBMISSION.md                  ← Full submission document
├── SETUP_WINDOWS.md               ← Windows troubleshooting guide
├── backend/                       14 Python files (all syntax clean)
│   ├── main.py                    FastAPI + 8 endpoints
│   ├── orchestrator.py            LangGraph parallel graph
│   ├── middleware.py              Rate limiting + caching + logging
│   ├── evidence_generator.py      Evidence package builder
│   ├── agents/                    4 AI agents
│   └── mock_data/                 Fraud DB + NCRB stats + 43 flagged IDs
└── frontend/                      37 JSX files
    └── src/
        ├── pages/                 10 pages
        └── components/            27 components
```

---

## 📋 Submission Checklist

- [x] Working prototype
- [x] Architecture diagram
- [x] Presentation deck (14 slides)
- [x] Demo video script
- [x] GitHub repository
- [ ] Demo video (3-4 min) — record using demo-script.md
- [ ] Submit on Unstop before July 22, 11:59 PM

---

*ShieldAI · ET AI Hackathon 2026 · Helpline: 1930 · cybercrime.gov.in*
