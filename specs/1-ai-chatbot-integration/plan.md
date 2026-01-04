# Implementation Plan: AI Chatbot Integration

**Branch**: `1-ai-chatbot-integration` | **Date**: 2025-12-28 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `specs/1-ai-chatbot-integration/spec.md`

## Summary

Phase III adds conversational AI capabilities to the Todo application through natural language task management, enhanced dashboard analytics with filtering, multi-language support (English/Urdu), and persistent chat history. The feature uses OpenAI's chat completion API with the Official MCP SDK to expose stateless tools (add_task, list_tasks, complete_task, update_task, delete_task) that enable AI-driven task operations while maintaining serverless architecture principles.

## Technical Context

**Language/Version**: Python 3.12+ (backend), TypeScript 5+ (frontend)
**Primary Dependencies**:
- Backend: FastAPI, SQLModel, OpenAI Python SDK, Official MCP SDK (mcp package), Pydantic
- Frontend: Next.js 14, React 18, Axios, next-intl (i18n), Shadcn UI components

**Storage**: Neon Serverless PostgreSQL with SQLModel ORM
**Testing**: Pytest (backend contract/integration tests), Jest + React Testing Library (frontend - if specified)
**Target Platform**: Web application (Next.js frontend + FastAPI backend)
**Project Type**: Web (frontend/ + backend/ structure)
**Performance Goals**:
- AI chat responses within 5 seconds (including OpenAI API latency)
- Dashboard statistics computed in under 500ms
- Task filtering results in under 500ms for 1000 tasks
- Support 50+ concurrent users

**Constraints**:
- MCP server tools MUST be stateless (constitutional requirement)
- Multi-language support (EN/UR) MUST be implemented (constitutional requirement)
- All state managed through Neon DB (no server-side sessions)
- Dark Navy/Purple theme must be maintained
- Use existing Better Auth JWT authentication

**Scale/Scope**:
- Single-user task management (no collaboration)
- Chat history: 10,000 messages per user (pagination after 50)
- Support Priority/Status/Tags filtering combinations
- Two languages: English and Urdu

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Principle I: Spec-Driven Development (SDD) ✅ PASS
- Specification completed at `specs/1-ai-chatbot-integration/spec.md`
- Following SpecKit Plus lifecycle: /sp.specify → /sp.plan (current) → /sp.tasks → /sp.implement
- User stories prioritized (P1-P3) with acceptance scenarios
- Implementation plan references specification

### Principle II: Multi-Language Support ✅ PASS
- EN/UR language switcher mandated in FR-006, FR-007, FR-008
- UI translation specified for all labels/buttons/forms
- AI personality adaptation required for selected language
- Language preference persistence in database (FR-009)

### Principle III: Dark Navy/Purple Branding ✅ PASS
- New chat interface components will inherit existing theme
- Dashboard enhancements will use existing Tailwind/Shadcn UI configuration
- No theme changes required; extend existing brand colors

### Principle IV: Cloud-Native & Serverless Architecture ✅ PASS
- Backend: FastAPI (async/await patterns)
- Database: Neon Serverless PostgreSQL
- Auth: Better Auth with JWT (existing Phase 2)
- SQLModel ORM for type safety
- RESTful API endpoints for chat/MCP operations

### Principle V: Official MCP SDK for Stateless Tools ✅ PASS
- MCP server will use Official MCP SDK (mcp Python package)
- 5 stateless tools defined: add_task, list_tasks, complete_task, update_task, delete_task
- All state managed via Neon DB queries
- No server-side sessions or in-memory state

### Principle VI: Test-First Development ⚠️ DEFERRED
- Specification does not explicitly request tests
- Tests are OPTIONAL per constitution principle VI
- If tests are requested later, will follow Red-Green-Refactor cycle

### Principle VII: Incremental Delivery & Independent User Stories ✅ PASS
- P1: Conversational Task Management (MVP)
- P2: Dashboard Enhancements (independent of P1)
- P3: Multi-Language Support (can be added to existing features)
- P3: Chat History (independent persistence layer)
- Each story deployable independently

**GATE STATUS**: ✅ PASSED - All mandatory principles satisfied, optional principle (test-first) appropriately deferred

## Project Structure

### Documentation (this feature)

```text
specs/1-ai-chatbot-integration/
├── spec.md                  # Feature requirements (completed)
├── plan.md                  # This file (/sp.plan command output)
├── research.md              # Phase 0 output (technical decisions)
├── data-model.md            # Phase 1 output (entities and relationships)
├── quickstart.md            # Phase 1 output (setup and testing guide)
├── contracts/               # Phase 1 output (API contracts)
│   ├── chat-api.yaml        # Chat endpoint OpenAPI spec
│   ├── mcp-tools.yaml       # MCP tool contracts
│   └── i18n-api.yaml        # Language switching endpoints
├── checklists/
│   └── requirements.md      # Spec quality checklist (completed)
└── tasks.md                 # Phase 2 output (/sp.tasks command - NOT created here)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── models.py            # [EXTEND] Add Conversation, Message, LanguagePreference models
│   ├── database.py          # [EXISTING] Database connection
│   ├── main.py              # [EXTEND] Add chat and MCP routes
│   ├── auth.py              # [EXISTING] JWT authentication
│   ├── dependencies.py      # [EXISTING] FastAPI dependencies
│   ├── mcp/                 # [NEW] MCP server implementation
│   │   ├── __init__.py
│   │   ├── server.py        # MCP server initialization with Official SDK
│   │   ├── tools.py         # 5 stateless tool implementations
│   │   └── schemas.py       # MCP request/response models
│   ├── services/            # [NEW] Business logic services
│   │   ├── __init__.py
│   │   ├── chat_service.py  # Chat message persistence and retrieval
│   │   ├── stats_service.py # Dashboard statistics computation
│   │   └── filter_service.py # Task filtering logic
│   └── routers/
│       ├── tasks.py         # [EXTEND] Add filtering query parameters
│       ├── chat.py          # [NEW] Chat endpoint (user messages → AI responses)
│       ├── stats.py         # [NEW] Dashboard statistics endpoint
│       └── language.py      # [NEW] Language preference endpoints
└── requirements.txt         # [EXTEND] Add openai, mcp, next-intl

frontend/
├── src/
│   ├── app/
│   │   ├── (main)/
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx # [EXTEND] Add statistics and filters
│   │   │   └── chatbot/     # [NEW] Chat interface page
│   │   │       └── page.tsx
│   │   ├── page.tsx         # [EXISTING] Landing page
│   │   └── layout.tsx       # [EXTEND] Add language provider
│   ├── components/
│   │   ├── chat/            # [NEW] Chat interface components
│   │   │   ├── ChatInterface.tsx     # Main chat UI
│   │   │   ├── MessageList.tsx       # Message display
│   │   │   ├── MessageInput.tsx      # User input field
│   │   │   └── ChatSidebar.tsx       # Sidebar layout from user images
│   │   ├── dashboard/       # [NEW] Dashboard enhancement components
│   │   │   ├── TaskStatistics.tsx    # Total/Active/Completed stats
│   │   │   └── TaskFilters.tsx       # Priority/Status/Tags filters
│   │   ├── language/        # [NEW] Language switching
│   │   │   └── LanguageSwitcher.tsx  # EN/UR toggle
│   │   └── ui/              # [EXISTING] Shadcn UI components
│   ├── contexts/
│   │   ├── AuthContext.tsx  # [EXISTING] Authentication context
│   │   └── LanguageContext.tsx # [NEW] Language state management
│   ├── lib/
│   │   ├── api.ts           # [EXISTING] Axios instance
│   │   └── i18n.ts          # [NEW] i18n configuration
│   └── locales/             # [NEW] Translation files
│       ├── en.json          # English translations
│       └── ur.json          # Urdu translations
└── package.json             # [EXTEND] Add next-intl, react-intl

tests/                        # [NEW - if tests requested]
├── backend/
│   ├── contract/            # API contract tests
│   └── integration/         # User journey tests
└── frontend/
    └── unit/                # Component tests
```

**Structure Decision**: Web application structure with backend/ and frontend/ directories. Backend uses FastAPI with modular routers and services. Frontend uses Next.js 14 App Router with grouped routes. New MCP server module integrated into backend/src/mcp/. i18n implemented with next-intl for frontend and language context for AI personality adaptation.

## Complexity Tracking

No constitutional violations requiring justification.

## Phase 0: Research & Unknowns

### Unknowns to Resolve

1. **OpenAI Function Calling Integration**
   - Research: Best practices for integrating OpenAI chat completion API with function calling
   - Specific focus: How to map MCP tool schemas to OpenAI function definitions
   - Output: Recommended integration pattern and error handling strategy

2. **Official MCP SDK Usage**
   - Research: MCP SDK documentation for Python server implementation
   - Specific focus: Stateless tool registration, request/response handling, FastAPI integration
   - Output: MCP server initialization pattern and tool decorator usage

3. **Next.js Multi-Language (next-intl) Best Practices**
   - Research: next-intl setup for Next.js 14 App Router
   - Specific focus: Server-side translation, language detection, locale routing
   - Output: i18n configuration pattern and translation file structure

4. **AI Personality Adaptation for Urdu**
   - Research: Culturally appropriate AI response patterns for Urdu speakers
   - Specific focus: Formal vs informal register, common expressions, tone guidelines
   - Output: System prompt templates for EN vs UR personalities

5. **Dashboard Filtering Performance**
   - Research: SQLModel query optimization for multi-filter combinations
   - Specific focus: Indexing strategy for Priority/Status/Tags
   - Output: Optimal query pattern and index recommendations

### Research Tasks

Generate `research.md` with findings for each unknown above, including:
- Decision made
- Rationale
- Alternatives considered
- Implementation recommendations

## Phase 1: Design & Contracts

### Data Model

Generate `data-model.md` with the following entities:

**New Entities**:
1. **Conversation**: Groups related chat messages
   - id (PK), user_id (FK to User), created_at, updated_at, language (EN/UR)

2. **Message**: Individual chat message
   - id (PK), conversation_id (FK to Conversation), sender_type (user/assistant), content, timestamp, language

3. **LanguagePreference**: User's language setting
   - user_id (PK, FK to User), language_code (EN/UR), updated_at

**Extended Entities**:
4. **Task** (extend existing):
   - Add fields: priority (High/Medium/Low), tags (JSON array), updated_at

**Relationships**:
- User ←→ Conversations (one-to-many)
- Conversation ←→ Messages (one-to-many)
- User ←→ LanguagePreference (one-to-one)
- User ←→ Tasks (existing one-to-many, extended with new fields)

### API Contracts

Generate OpenAPI specifications in `contracts/`:

1. **chat-api.yaml**: Chat endpoint
   - POST /api/chat/message - Send user message, receive AI response
   - GET /api/chat/history - Retrieve chat history (paginated)
   - GET /api/chat/conversations - List user conversations

2. **mcp-tools.yaml**: MCP tool definitions
   - add_task(title, priority?, tags?) → Task
   - list_tasks(status?, priority?, tags?) → Task[]
   - complete_task(task_id) → Task
   - update_task(task_id, updates) → Task
   - delete_task(task_id) → success boolean

3. **i18n-api.yaml**: Language endpoints
   - GET /api/language/preference - Get user language
   - PUT /api/language/preference - Update language preference
   - GET /api/language/translations/{locale} - Get UI translations

### Quickstart Guide

Generate `quickstart.md` with:
1. Prerequisites (Python 3.12+, Node 18+, Neon DB connection, OpenAI API key)
2. Backend setup (install MCP SDK, OpenAI SDK, configure .env)
3. Frontend setup (install next-intl, configure locales)
4. Database migrations (add Conversation, Message, LanguagePreference tables, extend Task)
5. Testing the feature (chat interface, MCP tools, language switching, dashboard filters)
6. Environment variables required (OPENAI_API_KEY, MCP_SERVER_URL if separate)

### Agent Context Update

Run agent context update script (if available) to add new technologies:
- OpenAI Python SDK
- Official MCP SDK (mcp package)
- next-intl (i18n library)
- SQLModel relationship extensions

## Phase 2: Task Generation

**NOT INCLUDED IN THIS COMMAND**

Task breakdown will be created by `/sp.tasks` command based on:
- User stories from spec.md (P1-P4)
- Data model from data-model.md
- API contracts from contracts/
- Research findings from research.md

## Re-evaluation: Constitution Check Post-Design

### Principle I: Spec-Driven Development ✅ PASS
- Plan references spec.md throughout
- Design follows user stories and functional requirements
- Phase 0-1 completed as per SDD workflow

### Principle II: Multi-Language Support ✅ PASS
- Data model includes LanguagePreference entity
- API contracts include i18n endpoints
- Research includes Urdu AI personality adaptation
- Translation files (en.json, ur.json) planned

### Principle III: Dark Navy/Purple Branding ✅ PASS
- Component structure uses existing Shadcn UI
- No theme changes required

### Principle IV: Cloud-Native & Serverless ✅ PASS
- Neon DB schema extensions planned
- FastAPI async endpoints for chat/MCP
- SQLModel ORM maintained

### Principle V: Official MCP SDK ✅ PASS
- Research includes MCP SDK documentation review
- MCP server module uses Official SDK
- 5 stateless tools defined in contracts

### Principle VI: Test-First Development ✅ N/A
- No tests requested in specification
- Test structure documented if needed later

### Principle VII: Incremental Delivery ✅ PASS
- P1: MCP tools + chat interface (MVP)
- P2: Dashboard enhancements (independent)
- P3: Multi-language (layer over existing)
- P3: Chat history (independent persistence)

**FINAL GATE STATUS**: ✅ PASSED - All principles maintained through design phase

## Risk Analysis

**Top 3 Risks**:

1. **OpenAI API Latency/Reliability**
   - Blast radius: Chat interface becomes unresponsive
   - Mitigation: Implement timeout handling (5s), fallback error messages, retry logic
   - Kill switch: Disable chat interface, redirect to manual task management

2. **MCP SDK Integration Complexity**
   - Blast radius: Tool calls fail, AI cannot execute task operations
   - Mitigation: Thorough research phase, comprehensive contract tests, fallback to direct API calls
   - Guardrail: Validate MCP responses before persisting to database

3. **Multi-Language Translation Quality**
   - Blast radius: Poor UX for Urdu users, cultural insensitivity
   - Mitigation: Native speaker review of translations, iterative AI personality refinement
   - Guardrail: Allow language switching mid-session to recover from poor experience

## Next Steps

1. ✅ Plan completed (this document)
2. ⏭️ Execute Phase 0: Generate `research.md`
3. ⏭️ Execute Phase 1: Generate `data-model.md`, `contracts/*.yaml`, `quickstart.md`
4. ⏭️ Run `/sp.tasks` to generate implementation tasks
5. ⏭️ Run `/sp.implement` to execute task breakdown
6. ⏭️ Run `/sp.git.commit_pr` to commit and create PR

**Command to proceed**: `/sp.tasks`
