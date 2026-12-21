# Security Policy

## Scope & Safety Guarantees

**Swiggy CampusDrop** is a hackathon prototype for **Swiggy Food for Thought 2.0** (BIT Mesra, Deoghar Campus):

- **No Real Payments:** Checkout is strictly simulated (`paymentSimulated: true`). No payment credentials or cards are collected.
- **Read-Only External MCP:** The live Swiggy Food MCP adapter (`src/lib/swiggy-mcp/live-adapter.ts`) enforces an allowlist restricted strictly to read-only discovery tools (`get_addresses`, `search_restaurants`, `search_menu`, `get_restaurant_menu`). Cart mutation and live order placement are explicitly blocked.
- **OAuth Token Protection:** Swiggy OAuth 2.1 + PKCE (`S256`) tokens are stored only in HTTP-only, `SameSite=Lax` (and `Secure` over HTTPS) cookies encrypted with AES-256-GCM using `SWIGGY_MCP_TOKEN_SECRET`. Tokens never enter client bundles.
- **Single-Use Buddy QR Protection:** Both `/api/buddy-pass/redeem` and `/api/rider/verify-collection` enforce expiry/revocation checks and atomic conditional updates inside `prisma.$transaction` to prevent duplicate or concurrent redemption.

## Known Dependency Note

`npm audit --omit=dev` currently reports transitive high-severity advisories under `prisma@6.19.3` → `@prisma/config` (`deepmerge-ts` / `effect`). These live in Prisma's CLI config loader (not runtime user-request parsing). Upgrading to Prisma 7 is tracked as a future breaking-change migration.

## Reporting a Vulnerability

If you find a security issue, please **do not** open a public issue with sensitive details or exploit payloads. Instead, report it privately via GitHub Security Advisories on this repository so the maintainers can investigate and ship a fix promptly.
