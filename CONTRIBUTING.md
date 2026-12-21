# Contributing to Swiggy CampusDrop

Thank you for your interest in improving **CampusDrop** (built by Team Bounty Hunters for **Swiggy Food for Thought 2.0**).

## Local Setup

1. Clone the repository and install dependencies:
   ```bash
   git clone https://github.com/manishraj019hs-create/SWIGGYY.git
   cd SWIGGYY
   cp .env.example .env
   npm ci --include=dev
   ```
2. Generate the Prisma client and initialize the local SQLite database:
   ```bash
   npx prisma generate
   npx prisma db push
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Before Opening a Pull Request

Run the same checks enforced by GitHub Actions CI:

```bash
npx prisma validate
npm run typecheck
npm run lint
npm run test:phase3
npm run test:phase4
npm run build
```

## Guidelines

- **Keep secrets out of git:** Never commit `.env`, `.db`, OAuth tokens, or personal credentials.
- **Label simulated vs measured data honestly:** Any mock/illustrative financial or telemetry metric must stay clearly labeled as simulated.
- **Read-only external MCP scope:** Never add live payment or live order placement calls against `https://mcp.swiggy.com/food`.
- **Keep `video-production/` isolated:** It has its own `package.json` for Remotion rendering and is excluded from the root TypeScript and ESLint checks.
