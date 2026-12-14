
@echo off
start "PhishingGuard Backend" cmd /k "cd /d C:\Users\anony\OneDrive\Desktop\website\backend && python app.py"
start "PhishingGuard Frontend" cmd /k "cd /d C:\Users\anony\OneDrive\Desktop\website\frontend && npm run dev"
timeout /t 5
start http://localhost:5173
