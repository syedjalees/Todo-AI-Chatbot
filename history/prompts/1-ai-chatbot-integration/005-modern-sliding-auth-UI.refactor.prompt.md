---
id: 005
title: Modern Sliding Auth UI Refactor
stage: refactor
date: 2026-01-01
surface: agent
model: claude-sonnet-4.5
feature: ai-chatbot-integration
branch: 1-ai-chatbot-integration
user: <user>
command: Refactor the Authentication Pages (Sign In & Sign Up) for a Modern Sliding Experience
labels: [auth, UI, animation, framer-motion]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - frontend/package.json (added framer-motion dependency)
  - frontend/src/app/[locale]/(auth)/layout.tsx (created unified auth layout with sliding animations)
  - frontend/src/app/[locale]/(auth)/sign-in/page.tsx (simplified to use layout)
  - frontend/src/app/[locale]/(auth)/sign-up/page.tsx (simplified to use layout)
tests:
  - Build validation (PASS)
---

## Prompt

Refactor the Authentication Pages (Sign In & Sign Up) for a Modern Sliding Experience:

Create a unified "Auth Layout" at 'frontend/src/app/[locale]/(auth)/layout.tsx' that holds both Sign-in and Sign-up logic in a single view.

Use 'Framer Motion' to animate the transition:

When clicking "Sign Up", the Sign-in form should slide out to the left/right and the Sign-up form should slide in.

Add a "Welcome Back" / "Join Us" overlay panel that moves in the opposite direction of the form (Parallax effect).

Theme Consistency: Apply the same colorful gradient (#6366f1 to #a855f7) and glassmorphism (backdrop-blur) from the dashboard to the Auth cards.

URL Sync: Ensure the URL still updates to '/auth/login' or '/auth/register' even though it's a sliding animation (use 'window.history.pushState' or Next.js shallow routing).

Responsive: Mobile par ye sliding effect stack ho jana chahiye ya fade-in animation mein badal jana chahiye.

## Response snapshot

Created a unified authentication layout with modern sliding animations. The implementation includes:

1. **Framer Motion Integration**: Installed framer-motion package and configured smooth spring-based animations for form transitions
2. **Unified Layout**: Created a single layout that manages both Sign-in and Sign-up forms with URL-based state management
3. **Sliding Animation**: Forms slide in/out horizontally with scale and opacity transitions (stiffness: 300, damping: 30)
4. **Parallax Overlay**: A right-side panel (desktop only) with "Welcome Back"/"Join Us" content that moves opposite to the forms (slower timing: stiffness: 200, damping: 25)
5. **Theme Consistency**: Applied gradient backgrounds (indigo-500 to purple-600), glassmorphism with backdrop-blur-xl, and consistent styling matching dashboard
6. **URL Sync**: Implemented Next.js shallow routing (router.push with scroll: false) to update URLs without full page reload
7. **Responsive Design**: Desktop shows side-by-side layout with overlay; mobile shows single column with form-only (no overlay panel)
8. **Theme Toggle**: Added dark/light mode toggle with Sun/Moon icons
9. **Loading States**: Integrated loading indicators during authentication with disabled buttons

The layout uses usePathname to detect route changes and manages form visibility accordingly. All authentication logic (login/register) has been consolidated into the layout.

## Outcome

- ✅ Impact: Successfully transformed separate auth pages into a modern, animated single-view experience with sliding transitions and parallax effects
- 🧪 Tests: Production build completed successfully with no TypeScript or lint errors
- 📁 Files: Created unified auth layout, updated sign-in/sign-up pages, added framer-motion dependency
- 🔁 Next prompts: None directly; could consider adding additional polish animations or error handling enhancements
- 🧠 Reflection: Implementation completed with careful attention to TypeScript compatibility for Framer Motion variants. Used spring physics for natural-feeling animations. Mobile responsiveness handled by hiding overlay panel.

## Evaluation notes (flywheel)

- Failure modes observed: Initial TypeScript errors with Framer Motion variant types requiring transition properties to be moved from variant definitions to motion component props
- Graders run and results (PASS/FAIL): Build validation PASS - successful compilation and static page generation
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): N/A - implementation complete as requested
