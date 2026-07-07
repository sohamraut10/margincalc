# margincalc.in

**India's first AI-powered F&O tax & P&L intelligence platform.**

Free, hyper-accurate calculators for STT, brokerage, turnover, advance tax — with AI tax planning on top.

## Features

- **F&O Full Charges & Net P&L Calculator** — Every charge broken down (STT, brokerage, GST, stamp, etc.)
- **STT Calculator** — Accurate buy/sell/exercise rates
- **Turnover + CSV Upload** — Detects tax audit risk (₹1Cr+)
- **Advance Tax Estimator**
- **Loss Set-off Tool**
- **Gemini AI Tax Planner** — Personalized advice (requires GEMINI_API_KEY)
- **Razorpay Payment buttons** for subscriptions/reports
- Lively, modern UI with animations

## Quick Start

```bash
cd margincalc
cp .env.example .env.local
# Add your GEMINI_API_KEY to .env.local
npm run dev
```

Open http://localhost:3000 (or 3001 if port taken)

## Environment

```env
GEMINI_API_KEY=your-gemini-key
```

Get a free key: https://aistudio.google.com/app/apikey

## Stack

- Next.js 16 + TypeScript + Tailwind
- Framer Motion
- Gemini 1.5 Flash for AI
- Razorpay for payments

## Why this wins

350k+ monthly searches for F&O tax/charges keywords. Weak existing tools. Strong SEO flywheel.

---

Built for Indian retail F&O traders who get surprise tax bills every March.
