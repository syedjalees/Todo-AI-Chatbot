---
id: 007
title: Unified Landing Auth Experience Refactor
stage: refactor
date: 2026-01-01
surface: agent
model: claude-sonnet-4.5
feature: ai-chatbot-integration
branch: 1-ai-chatbot-integration
user: <user>
command: Refactor Entire Landing & Auth Experience into a Single Component
labels: [landing, auth, state-management, framer-motion, animation]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - frontend/src/app/[locale]/page.tsx (completely rewritten with unified landing/auth)
tests:
  - Build validation (PASS)
  - Lint validation (PASS)
  - TypeScript validation (PASS)
---

## Prompt

Refactor the Entire Landing & Auth Experience into a Single Component:

Landing UI: Create a stunning hero section at '/' with a colorful gradient and two buttons: "Sign In" and "Sign Up" exactly as shown in the generated image.

State-Based Navigation: Instead of routing to new pages, use a 'useState' (e.g., const [view, setView] = useState('landing')) to switch between 'landing', 'login', and 'signup'.

Framer Motion Animation: When a button is clicked, the "Welcome" text should scale down or move to the side. The Auth Form (Login or Register) should slide in from the opposite side or expand from the center.

The background gradient should remain constant to provide a seamless feel.

Fix Hooks: Ensure all hooks are at the top of 'page.tsx' to avoid a "Rendered more hooks" error.

Back Button: Add a small "Back" arrow inside the form to animate back to the Landing UI.

## Response snapshot

Successfully refactored the entire landing and auth experience into a single unified component with the following enhancements:

### State-Based Navigation System:
1. **View State Management**: Implemented `view` state with three states: 'landing', 'login', 'signup'
2. **No Page Routing**: All navigation happens within the same component using state transitions
3. **Direction Tracking**: Added `direction` state to control slide direction for Framer Motion
4. **Seamless Transitions**: Constant background gradient (indigo-50 → purple-50 → pink-50 / dark) remains visible throughout all view transitions

### Landing View (`frontend/src/app/[locale]/page.tsx:419`):
1. **Stunning Hero Section**:
   - Gradient icon with sparkle decoration
   - Large "Welcome to TodoApp" heading with gradient text
   - Descriptive tagline about AI-powered task management
   - Two prominent CTA buttons (Sign In & Sign Up)

2. **Feature Highlights Grid**:
   - Three glassmorphism cards showcasing: AI-Powered, Easy to Use, Secure
   - Each card has gradient icon and description
   - Consistent `bg-white/10` + `backdrop-blur-md` glassmorphism

3. **Entrance Animations**:
   - Staggered animations with delay sequences
   - Fade-in from opacity 0 + y-offset to y:0
   - Scale and slide effects

### Auth Forms (Login & Signup):
1. **Unified Form Design**:
   - Glassmorphism card with `bg-white/50` + `backdrop-blur-xl`
   - Gradient icon badge matching app theme
   - Form labels and inputs with glassmorphism

2. **Slide Animations**:
   - Forms slide from left/right (x: ±100% to 0)
   - Scale effect on enter (0.95 to 1)
   - Spring physics (stiffness: 300, damping: 30) for natural feel

3. **Back Button**:
   - Positioned absolute top-left inside form
   - ArrowLeft icon
   - Smooth hover transition
   - Returns to landing view

### Technical Implementation:
1. **Hook Order Compliance**: All hooks (useState, useRouter, useAuth, useTheme) at the very top before any conditional logic
2. **Framer Motion AnimatePresence**: Uses `mode="wait"` for smooth transitions between views
3. **Custom Direction**: Slide direction updates when transitioning between login/signup
4. **Form State Management**: Separate username/password state for forms, reset appropriately on view change
5. **Loading States**: Disabled submit buttons with loading text ("Signing In..." / "Creating Account...")
6. **Theme Integration**: Full dark/light mode support with Sun/Moon toggle
7. **Glassmorphism Consistency**: All cards use `bg-white/10` + `backdrop-blur-md` for premium translucent effect
8. **Gradient Scheme**: Indigo-purple theme (indigo-500 to purple-600) matching #6366f1 to #a855f7 color specification

### Background Elements:
- Three decorative gradient circles with blur effects
- Positioned absolutely with pointer-events-none
- Colors: indigo-500/20, purple-500/20, pink-400/10
- Creates depth and visual interest without interfering with content

## Outcome

- ✅ Impact: Created a cohesive, modern landing/auth experience with state-based navigation and smooth Framer Motion transitions, eliminating page reloads
- 🧪 Tests: Production build successful with no TypeScript or lint errors; all animations compile correctly
- 📁 Files: Complete rewrite of landing page with unified state management; old sign-in/sign-up pages now redundant (but can still exist for backward compatibility if needed)
- 🔁 Next prompts: None directly; could consider adding password visibility toggle, form validation feedback, or more micro-interactions
- 🧠 Reflection: The unified approach provides a much smoother UX by keeping users in the same page while transitioning between views. State-based navigation eliminates loading times between pages. Framer Motion's spring physics creates natural-feeling transitions. The constant background gradient provides visual continuity throughout the experience.

## Evaluation notes (flywheel)

- Failure modes observed: Initial direction state wasn't being updated on view transitions; fixed by adding setDirection() calls in goToLogin/goToSignup handlers
- Graders run and results (PASS/FAIL): Build validation PASS, Lint validation PASS, TypeScript validation PASS
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): N/A - implementation complete as requested
