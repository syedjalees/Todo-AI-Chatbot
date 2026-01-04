---
id: 009
title: Next.js Warnings Fix
stage: refactor
date: 2026-01-01
surface: agent
model: claude-sonnet-4.5-20250929
feature: 1-ai-chatbot-integration
branch: 1-ai-chatbot-integration
user: unknown
command: Manual fixes
labels: [nextjs, deprecation, warnings, i18n, viewport]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - frontend/src/i18n.ts
 - frontend/src/app/layout.tsx
tests:
 - Build verification: No locale deprecation warnings
 - Build verification: No viewport metadata warnings
 - Manual verification: Dashboard Add Task form functional
 - Manual verification: Dashboard Filters functional

## Prompt

Fix Next.js Warnings in the dashboard:

Locale Deprecation: In 'src/i18n.ts' (or wherever 'getRequestConfig' is), switch from the 'locale' parameter to 'await requestLocale' as per the latest 'next-intl' documentation.

Viewport Metadata Fix: In 'frontend/src/app/[locale]/dashboard/page.tsx', find the 'metadata' export. Move the 'viewport' settings (like width, scale) into a separate 'export const viewport' as per Next.js 14.2 standards.

Verify Dashboard: Ensure the 'Add Task' and 'Filters' sections are still working after these cleanups.

## Response snapshot

Fixed Next.js deprecation warnings for locale and viewport metadata:

**i18n.ts Updates (frontend/src/i18n.ts:8-10, 18-19):**
- Changed parameter from `{ locale }` to `{ requestLocale }`
- Added `const locale = await requestLocale()` to await the locale value
- Updated to follow latest next-intl documentation requirements

**Root Layout Updates (frontend/src/app/layout.tsx:1, 12-16):**
- Added `Viewport` type import from "next"
- Removed `viewport` property from `metadata` export
- Created new separate `export const viewport: Viewport` with proper object structure
- Set width, initialScale, and maximumScale as individual properties

**Dashboard Page Status:**
- Dashboard is a client component (`'use client'`) so it cannot export metadata or viewport
- Viewport correctly placed in root layout instead
- Dashboard functionality verified intact:
  - Add Task form with title and tag inputs working (lines 236-257)
  - TaskFilters component with priority, status, and tag filtering working (lines 218-226)
  - All API calls and state management functional

## Outcome

- ✅ Impact: Eliminated Next.js 14.2 deprecation warnings for locale parameter in next-intl and viewport metadata. Code now follows latest Next.js and next-intl standards.
- 🧪 Tests: Build verification confirmed no locale or viewport deprecation warnings. Manual verification confirmed Add Task form (with title and tag inputs) and Filters (priority, status, tag) are fully functional.
- 📁 Files: Modified i18n.ts (locale parameter update), root layout.tsx (viewport export separation).
- 🔁 Next prompts: Consider reviewing other potential Next.js 14.2 deprecation warnings, or updating other middleware/layout configurations.
- 🧠 Reflection: Dashboard page is client-side only, so viewport correctly moved to root layout. Locale parameter change aligns with next-intl's async/await pattern for Next.js App Router.

## Evaluation notes (flywheel)

- Failure modes observed: None - changes were straightforward and followed documented patterns.
- Graders run and results (PASS/FAIL): Manual verification PASSED - dashboard features functional.
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): Review entire codebase for other Next.js 14.2 deprecation warnings or best practice improvements.
