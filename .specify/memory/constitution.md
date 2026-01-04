<!--
Sync Impact Report:
Version: 0.1.0 → 1.0.0 (MAJOR - Initial constitution establishment)
Modified Principles: N/A (initial creation)
Added Sections:
  - Core Principles (7 principles established)
  - Technology Stack & Architecture
  - Development Workflow
  - Governance
Removed Sections: N/A
Templates Status:
  ✅ spec-template.md - aligned with user story priorities and constitution principles
  ✅ plan-template.md - aligned with technical context and constitution checks
  ✅ tasks-template.md - aligned with user story organization and test-first principles
Follow-up TODOs: None
-->

# Todo AI Chatbot Constitution

## Core Principles

### I. Spec-Driven Development (SDD) - NON-NEGOTIABLE

**Rules:**
- ALL features MUST begin with a specification in `specs/<feature>/spec.md`
- NO manual coding outside the SpecKit Plus lifecycle (`/sp.specify` → `/sp.plan` → `/sp.tasks` → `/sp.implement`)
- User stories MUST be prioritized (P1, P2, P3...) and independently testable
- Each specification MUST include acceptance scenarios using Given-When-Then format
- Implementation plans MUST reference specifications and include constitution checks

**Rationale:** Ensures systematic development, traceability from requirements to implementation, and prevents ad-hoc changes that deviate from project goals. The lifecycle mandates that all work is documented, planned, and validated before code is written.

### II. Multi-Language Support - MANDATORY

**Rules:**
- ALL user-facing interfaces MUST support English and Urdu
- Language switching MUST be available in the UI (frontend)
- Backend API responses MUST support internationalization (i18n)
- Error messages, validation feedback, and notifications MUST be localized
- Default language is English; user preference MUST persist across sessions

**Rationale:** Broadens accessibility for diverse user bases and aligns with project requirement for English/Urdu bilingual support. Ensures inclusive user experience.

### III. Dark Navy/Purple Branding Theme - MANDATORY

**Rules:**
- UI MUST follow Dark Navy/Purple color scheme as per reference images
- Theme implementation MUST use CSS variables for maintainability
- Dark mode MUST be the primary theme with consistent application across all components
- Color palette MUST be defined in Tailwind configuration
- Component library (Shadcn UI) customizations MUST align with brand colors

**Rationale:** Establishes visual identity and brand consistency. Makes the product recognizable and maintains design coherence across all interfaces.

### IV. Cloud-Native & Serverless Architecture

**Rules:**
- Backend MUST use FastAPI with async/await patterns for performance
- Database MUST be Neon Serverless PostgreSQL (no local PostgreSQL instances)
- Authentication MUST use Better Auth with JWT tokens
- Database schema MUST use SQLModel (ORM) for type safety and validation
- API endpoints MUST be RESTful and follow OpenAPI 3.0 standards

**Rationale:** Leverages serverless infrastructure to reduce operational overhead, enables auto-scaling, and aligns with Phase 2 technology choices. SQLModel ensures type safety between Python and database schemas.

### V. Official MCP SDK for Stateless Tools - MANDATORY

**Rules:**
- AI integration (Phase 3+) MUST use the Official Model Context Protocol (MCP) SDK
- MCP tools MUST be stateless; state management handled externally
- MCP servers MUST expose capabilities via standardized interfaces
- Integration with OpenAI Agents MUST follow MCP patterns
- NO custom protocol implementations; rely on official SDK

**Rationale:** Ensures standardized AI tool integration, maintainability, and compatibility with evolving MCP specifications. Stateless design promotes scalability and testability.

### VI. Test-First Development - STRONGLY RECOMMENDED

**Rules:**
- When tests are requested in specifications, they MUST be written before implementation
- Follow Red-Green-Refactor cycle: write failing test → implement feature → refactor
- Contract tests for API endpoints (when specified)
- Integration tests for user journeys (when specified)
- Unit tests for critical business logic (when specified)

**Rationale:** While not mandatory for all features, test-first development ensures correctness, reduces regressions, and validates that implementation meets specification. Tests act as executable documentation.

### VII. Incremental Delivery & Independent User Stories

**Rules:**
- User stories MUST be implementable independently
- Each priority level (P1, P2, P3) MUST deliver standalone value
- P1 (highest priority) MUST constitute a viable MVP
- Features MUST be deployable after each user story completion
- NO cross-story dependencies that break independent deployment

**Rationale:** Enables agile delivery, allows early user feedback, reduces risk by delivering value incrementally. Each story can be tested, validated, and shipped independently.

## Technology Stack & Architecture

### Frontend Stack
- **Framework:** Next.js 14 (App Router) with TypeScript
- **Styling:** Tailwind CSS 3.4+ with Dark Navy/Purple theme
- **Components:** Shadcn UI (Radix UI primitives)
- **Icons:** Lucide React
- **State Management:** React Context + Server Actions (Next.js native patterns)
- **HTTP Client:** Axios
- **Theming:** next-themes for theme management

### Backend Stack
- **Framework:** FastAPI (Python 3.12+)
- **ORM:** SQLModel (Pydantic + SQLAlchemy)
- **Database:** Neon Serverless PostgreSQL
- **Authentication:** Better Auth with JWT
- **Validation:** Pydantic models
- **API Documentation:** Auto-generated OpenAPI (via FastAPI)

### AI Integration (Phase 3+)
- **Agent Framework:** OpenAI Agents
- **Protocol:** Model Context Protocol (MCP) using Official SDK
- **Architecture:** Stateless MCP tools with external state management

### Infrastructure (Phase 4+)
- **Containerization:** Docker
- **Orchestration:** Kubernetes (Minikube locally)
- **Package Management:** Helm
- **Cloud Provider:** DigitalOcean (Phase 5)
- **Event Streaming:** Kafka (Phase 5)
- **Microservices Framework:** Dapr (Phase 5)

### Development Tools
- **Version Control:** Git
- **Linting:** ESLint (frontend), Ruff (backend - recommended)
- **Formatting:** Prettier (frontend), Black (backend - recommended)
- **Type Checking:** TypeScript (frontend), mypy (backend - recommended)

## Development Workflow

### 1. Feature Lifecycle (SpecKit Plus)

All features MUST follow this lifecycle:

```
/sp.specify → /sp.clarify → /sp.plan → /sp.tasks → /sp.implement → /sp.git.commit_pr
```

**Breakdown:**
1. `/sp.specify` - Create feature specification with user stories
2. `/sp.clarify` (optional) - Identify underspecified areas via targeted questions
3. `/sp.plan` - Generate implementation plan with architecture decisions
4. `/sp.tasks` - Create dependency-ordered, testable tasks
5. `/sp.implement` - Execute implementation plan
6. `/sp.git.commit_pr` - Commit work and create pull request

### 2. Constitution Lifecycle

When updating project principles:

```
/sp.constitution → [Review] → [Propagate to templates]
```

### 3. Architectural Decision Records (ADRs)

When significant architectural decisions are made:
- Agent MUST suggest ADR creation with context
- User MUST approve before ADR is created
- Command: `/sp.adr <decision-title>`
- ADRs stored in `history/adr/`

**Significance Test (ALL must be true):**
- **Impact:** Long-term consequences on architecture
- **Alternatives:** Multiple viable options were considered
- **Scope:** Cross-cutting and influences system design

### 4. Prompt History Records (PHRs)

MANDATORY for all user interactions:
- Created automatically after each user request completion
- Stored in `history/prompts/<stage>/` or `history/prompts/<feature>/`
- Captures full user input (verbatim) and assistant response
- Enables learning and traceability

**Routing:**
- Constitution updates → `history/prompts/constitution/`
- Feature-specific work → `history/prompts/<feature-name>/`
- General queries → `history/prompts/general/`

### 5. Code Standards

- **Naming:** Use descriptive names; avoid abbreviations except for well-known terms
- **Modularity:** Keep functions/components small and single-purpose
- **Comments:** Use sparingly; prefer self-documenting code
- **Error Handling:** Explicit error types; user-friendly messages
- **Security:** NO hardcoded secrets; use environment variables
- **Performance:** Optimize only when measured; avoid premature optimization
- **Accessibility:** Follow WCAG 2.1 AA standards for UI

### 6. Version Control

- **Branching:** Feature branches named `###-feature-name`
- **Commits:** Conventional Commits format (feat:, fix:, docs:, etc.)
- **Pull Requests:** MUST reference specification and include testing evidence
- **Code Review:** Required for all merges to main branch

## Governance

### Amendment Process

1. **Proposal:** Document proposed changes with rationale
2. **Review:** Validate against project goals and existing principles
3. **Version Bump:**
   - **MAJOR:** Backward-incompatible governance/principle removals or redefinitions
   - **MINOR:** New principle/section added or materially expanded guidance
   - **PATCH:** Clarifications, wording, typo fixes, non-semantic refinements
4. **Propagation:** Update dependent templates (spec, plan, tasks, commands)
5. **Approval:** Document in Sync Impact Report
6. **PHR Creation:** Record constitution update in `history/prompts/constitution/`

### Compliance Review

- **Pre-Planning Gate:** Constitution check MUST pass before Phase 0 research
- **Post-Design Gate:** Re-check after Phase 1 design completion
- **Pull Request Gate:** Verify compliance during code review
- **Complexity Justification:** Any violations MUST be explicitly justified in plan.md Complexity Tracking section

### Versioning Policy

This constitution uses semantic versioning:
- Current version tracked in footer
- Ratification date marks initial adoption
- Last Amended date updated on any content change

### Runtime Guidance

- This constitution supersedes all other development practices
- For detailed agent-specific instructions, see `CLAUDE.md`
- All PRs and reviews MUST verify compliance with these principles
- Complexity MUST be justified when principles are violated

**Version**: 1.0.0 | **Ratified**: 2025-12-28 | **Last Amended**: 2025-12-28
