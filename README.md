# 💸 HostelSpend AI — Smart Expense & Burn-Rate Predictor

**HostelSpend AI** is an AI-powered financial intelligence web app built for **PromptWars (Track 2: Make Data Think)**. Instead of forcing students to manually categorize every chai or Zomato order, it ingests messy daily text dumps, `.CSV`/`.TXT` logs, and UPI/receipt screenshots to predict monthly burn rates, detect money leaks, and simulate habit changes in real time.

## 🚀 Key Features

- **Multimodal Messy Data Ingestion:** Paste raw WhatsApp notes, upload `.csv`/`.txt` files, or attach receipt/UPI screenshots—Gemini extracts structured expense data automatically.
- **Predictive Burn-Rate & Survival Countdown:** Calculates total logged spend, predicts end-of-month burn, and flags your exact **Days Until Broke**.
- **Interactive "What-If" Survival Simulator:** Drag sliders to cut Food & Delivery or Travel spending and see updated survival days and monthly savings in real time with zero extra API calls.
- **🎯 "Can I Afford It?" Goal Reverse-Planner:** Enter a target (e.g., *Goa Trip – ₹8,000*) to get an exact daily spend cap based on your current leaks.
- **🔥 Senior's Reality Check + Voice Roast Mode:** Delivers a Hinglish reality check with a 3-step survival checklist and built-in voice playback via the Web Speech API.
- **🛑 Midnight Impulse Blocker:** Evaluates impulse purchases against your current budget and stamps them **APPROVED** or **REJECTED** with survival-day impact.
- **💸 WhatsApp to UPI QR Udhaar Splitter:** Parses messy group chat expense logs and generates scannable UPI QR codes for instant friend settlements.
- **🧾 Shareable Bankruptcy Receipt:** Generates a thermal-receipt style summary card with your financial grade and one-click copy.

## 🛠️ Built With

- **AI & Prototyping:** Google AI Studio (`gemini-3.5-flash-lite` with automatic fallback to `gemini-2.5-flash` and `gemini-2.5-flash-lite`)
- **Development:** Google Antigravity (Agentic Vibe Coding workflow)
- **Frontend:** Vanilla HTML5, CSS3 (Dark Fintech UI), JavaScript (ES6+)
- **Libraries & APIs:** Chart.js, QRCode.js, Web Speech API
- **Deployment:** Netlify

## ⚡ Reliability & Architecture

- **Automatic Multi-Model Fallback:** Gracefully handles temporary `503`/`429` traffic spikes by switching to backup Gemini models automatically.
- **Smart Client-Side Caching:** Caches identical analysis requests in `localStorage` and includes pre-seeded sample data for instant offline demos.
- **Privacy-First:** Expense logs and preferences stay in the user's browser (`localStorage`).

## 💻 Running Locally

1. Clone the repository:
   ```bash
   git clone [https://github.com/your-username/hostelspend-ai.git](https://github.com/your-username/hostelspend-ai.git)
   cd hostelspend-ai
