# Push ShieldAI to GitHub — Step by Step

## Step 1 — Create the repository
1. Go to **github.com** and sign in
2. Click **New repository** (green button top right)
3. Name it: `shieldai`
4. Keep it **Public**
5. Do NOT tick "Add README" — we have our own
6. Click **Create repository**
7. Copy the repository URL (looks like: `https://github.com/YOUR_NAME/shieldai.git`)

## Step 2 — Push from PowerShell
Open PowerShell in the shieldai folder and run these commands one by one:

```powershell
git init
git add .
git commit -m "ShieldAI v5.0 - ET AI Hackathon 2026 - PS6 Digital Public Safety"
git branch -M main
git remote add origin https://github.com/YOUR_NAME/shieldai.git
git push -u origin main
```

Replace `YOUR_NAME` with your actual GitHub username.

## Step 3 — Verify
Go to `https://github.com/YOUR_NAME/shieldai` — you should see all files.

## Step 4 — Copy the URL for submission
Your GitHub URL to submit: `https://github.com/YOUR_NAME/shieldai`

---

## If git is not installed
Download from: https://git-scm.com/download/win
Run the installer with all defaults.
Then reopen PowerShell and repeat Step 2.

## If push fails (authentication)
GitHub now requires a Personal Access Token:
1. GitHub → Settings → Developer Settings → Personal Access Tokens → Tokens (classic)
2. Generate new token → tick "repo" scope → Copy token
3. Use the token as your password when prompted
