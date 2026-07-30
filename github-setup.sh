#!/bin/bash
# ShieldAI — GitHub Setup Script
# Run this once to initialize git and push to GitHub

echo ""
echo "🛡️  ShieldAI — GitHub Setup"
echo "================================"
echo ""

# Check git
if ! command -v git &> /dev/null; then
    echo "❌ git not found. Install git first."
    exit 1
fi

cd "$(dirname "$0")"

# Initialize if not already
if [ ! -d ".git" ]; then
    git init
    echo "✅ Git initialized"
fi

# Set default branch
git checkout -b main 2>/dev/null || git checkout main

# Configure (prompt if needed)
if [ -z "$(git config user.email)" ]; then
    read -p "Enter your GitHub email: " email
    git config user.email "$email"
fi
if [ -z "$(git config user.name)" ]; then
    read -p "Enter your name: " name
    git config user.name "$name"
fi

# Add all files
git add .
git status --short

echo ""
echo "📦 Files staged for commit."
echo ""

# Commit
git commit -m "feat: ShieldAI v1.0 — ET AI Hackathon 2026

4-agent AI system for digital fraud defense:
- Agent 1: Scam Classifier (Claude Sonnet 4.6)
- Agent 2: Fraud Network Graph Intelligence
- Agent 3: Counterfeit Currency Detector (OpenCV)
- Agent 4: Citizen Advisory AI (bilingual EN/Hindi)

LangGraph parallel orchestration via asyncio.gather
FastAPI backend + React frontend
Demo mode for offline operation
Evidence export for cybercrime.gov.in

PS6: AI for Digital Public Safety
ET AI Hackathon 2026"

echo ""
echo "✅ Committed."
echo ""

# Remote setup
read -p "Enter your GitHub repo URL (e.g. https://github.com/username/shieldai): " remote_url
if [ -n "$remote_url" ]; then
    git remote remove origin 2>/dev/null
    git remote add origin "$remote_url"
    echo ""
    echo "Pushing to GitHub..."
    git push -u origin main
    echo ""
    echo "✅ Pushed to GitHub!"
    echo "   Repo: $remote_url"
else
    echo "⚠  No remote URL entered. Run manually:"
    echo "   git remote add origin https://github.com/YOUR_USERNAME/shieldai"
    echo "   git push -u origin main"
fi

echo ""
echo "📋 Submission checklist:"
echo "   ✅ Working prototype — backend + frontend"
echo "   ✅ Architecture diagram — architecture-diagram.html"
echo "   ✅ Presentation deck — presentation.html (14 slides)"
echo "   ✅ Submission document — SUBMISSION.md"
echo "   ✅ Demo script — demo-script.md"
echo "   ✅ Standalone demo — standalone-demo.html"
echo "   ⬜ GitHub URL — paste above URL in submission"
echo "   ⬜ Demo video — record using demo-script.md"
echo ""
echo "🎯 Deadline: 22 July 2026, 11:59 PM"
echo ""
