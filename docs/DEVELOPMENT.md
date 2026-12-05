# Development Guide

## Prerequisites

- Node.js 20+
- npm 10+

## Local Setup

```bash
npm install
cp .env.example .env
```

For local serverless `/api/*` execution, use `vercel dev` (or set `TUTOR_PROVIDER=mock` in `.env` when testing without a Gemini API key).

## Verification

```bash
npm run lint && npm run typecheck && npm run test:coverage && npm run build
```
