# ShieldAI — Windows Setup Guide

## FASTEST OPTION (Zero setup — open this right now)
Open `standalone-demo.html` in Chrome. Done. Full working demo.

---

## Full Backend Setup

### Step 1 — Check Python
Open PowerShell and run:
```
python --version
```
Need Python 3.10, 3.11, or 3.12. Download from python.org if needed.

### Step 2 — Setup backend
```powershell
cd shieldai\backend
copy .env.example .env
notepad .env
```
In .env, replace `sk-ant-your-key-here` with your real Anthropic API key.
Get one free at: https://console.anthropic.com

### Step 3 — Install packages
```powershell
python -m pip install -r requirements.txt
```
If that fails, try:
```powershell
python -m pip install fastapi uvicorn anthropic langgraph python-dotenv python-multipart Pillow
```

### Step 4 — Run backend
```powershell
python main.py
```
You should see: `Uvicorn running on http://0.0.0.0:8000`

### Step 5 — Run frontend (new PowerShell window)
```powershell
cd shieldai\frontend
npm install
npm run dev
```
Open: http://localhost:5173

---

## Troubleshooting

**`pip` not recognized** → use `python -m pip` instead

**numpy fails (Python 3.14)** → requirements.txt already excludes numpy.
Currency scanner uses DEMO_MODE automatically if numpy missing.

**No API key yet** → Set `DEMO_MODE=true` in .env — works fully offline

**Port already in use** → Run `netstat -ano | findstr :8000` then kill that process

**Module not found** → Run `python -m pip install <module-name>`

---

## Demo Mode (No API key needed)
Edit `backend\.env`:
```
DEMO_MODE=true
```
This gives instant mock responses — perfect for testing and demos.
