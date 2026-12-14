# PhishingGuard.ai

**PhishingGuard.ai** is a modern, local-first cybersecurity SaaS dashboard for detecting and scoring potentially phishing emails using a transparent, deterministic rule-based engine.

## Privacy & Safety Guarantees
- **100% Local Processing**: All analysis runs strictly on your machine via the local Python Flask API (or the built-in parity browser engine fallback).
- **Zero External Transmission**: Pasted email content is never sent to external APIs, third-party services, or mail servers.
- **No Link Execution**: Extracted URLs are automatically defanged (`hxxps://example[.]com`) and rendered strictly as non-clickable text.

## Tech Stack
- **Frontend**: React 18, Vite, JavaScript, Tailwind CSS, Lucide Icons
- **Backend**: Python, Flask, Flask-CORS
- **Design Palette**: `#405580`, `#434777`, `#534789`, `#657DAA`, `#6581C9`, `#87DDDD`

## Project Structure
```text
website/
├── backend/
│   ├── analyzer.py          # Transparent 0–100 rule-based scoring engine
│   ├── app.py               # Local Flask API (/api/analyze, /api/samples, /api/health)
│   ├── samples.py           # Synthetic demonstration emails
│   ├── requirements.txt
│   └── tests/
│       └── test_analyzer.py # Unit tests for scoring & defanging
└── frontend/
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    ├── vite.config.js       # Proxies /api/* to http://127.0.0.1:5000
    └── src/
        ├── App.jsx
        ├── index.css
        ├── data/samples.js
        ├── utils/analyzer.js
        └── components/
            ├── Navbar.jsx
            ├── HeroSection.jsx
            ├── SampleSelector.jsx
            ├── EmailInputPanel.jsx
            ├── RiskScoreGauge.jsx
            ├── AnalysisReport.jsx
            └── ScoringRulesSection.jsx
```

## Running Locally

### 1. Start the Python Flask Backend
Requires Python 3.10+:
```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```
The local API runs at `http://127.0.0.1:5000`.

To run backend unit tests:
```powershell
cd backend
pytest
```

### 2. Start the React + Vite Frontend
Requires Node.js 18+:
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests directly to the local Flask server (`http://127.0.0.1:5000`). If the Flask server is not running, the frontend automatically falls back to its matching local JavaScript rule engine so you can still test locally in-browser.
