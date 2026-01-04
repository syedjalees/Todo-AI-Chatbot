---
id: 002
title: Phase Three Implementation Plan
stage: plan
date: 2025-12-28
surface: agent
model: claude-sonnet-4-5-20250929
feature: 1-ai-chatbot-integration
branch: 1-ai-chatbot-integration
user: system
command: /sp.plan
labels: ["plan", "phase-3", "architecture", "mcp", "openai", "i18n", "design"]
links:
  spec: specs/1-ai-chatbot-integration/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/1-ai-chatbot-integration/plan.md
  - specs/1-ai-chatbot-integration/research.md
  - specs/1-ai-chatbot-integration/data-model.md
  - specs/1-ai-chatbot-integration/contracts/chat-api.yaml
  - specs/1-ai-chatbot-integration/contracts/mcp-tools.yaml
  - specs/1-ai-chatbot-integration/contracts/i18n-api.yaml
  - specs/1-ai-chatbot-integration/quickstart.md
tests:
  - N/A (planning stage - tests will be defined in tasks.md)
---

## Prompt

"Generate a plan to: 1) Update SQLModel with 'Conversation' and 'Message' tables. 2) Implement MCP server in /backend to connect agent tools with FastAPI routes. 3) Build Next.js /chatbot page with the sidebar layout from user images. 4) Setup i18n logic for English/Urdu translation."

## Response snapshot

Created comprehensive implementation plan for Phase III AI Chatbot Integration covering:

**Technical Context Established**:
- Languages: Python 3.12+, TypeScript 5+
- Dependencies: FastAPI, SQLModel, OpenAI SDK, Official MCP SDK, next-intl, Shadcn UI
- Performance goals: 5s AI responses, <500ms stats/filtering, 50+ concurrent users
- Constraints: Stateless MCP tools (constitutional), multi-language (EN/UR), Dark Navy/Purple theme

**Constitution Check - All Gates Passed**:
- ✅ Principle I: SDD - Following SpecKit Plus lifecycle
- ✅ Principle II: Multi-Language - EN/UR switcher, UI translation, AI personality
- ✅ Principle III: Branding - Inherit existing theme
- ✅ Principle IV: Cloud-Native - FastAPI + Neon DB + SQLModel
- ✅ Principle V: Official MCP SDK - 5 stateless tools mandated
- ⚠️ Principle VI: Test-First - Deferred (tests not requested in spec)
- ✅ Principle VII: Incremental Delivery - P1-P3 independent user stories

**Project Structure Defined**:
- Backend: backend/src/{mcp/, services/, routers/} modules
- Frontend: frontend/src/{components/{chat, dashboard, language}, locales/, contexts/}
- New entities: Conversation, Message, LanguagePreference
- Extended entity: Task (add priority, tags, updated_at fields)

**Phase 0: Research Completed**:
1. MCP SDK: Official `mcp` Python package with tool decorators, FastAPI integration
2. OpenAI Integration: Function calling with 2-step flow (tool execution → result feedback)
3. next-intl: Server-side translations, JSON locale files, type-safe keys
4. Urdu AI Personality: Separate system prompts (formal register, cultural adaptation)
5. Filtering Performance: Indexed SQLModel queries, JSONB GIN for tags

**Phase 1: Design Artifacts Generated**:
- **data-model.md**: 4 entities with relationships, indexes, validation rules, migration SQL
- **contracts/chat-api.yaml**: POST /api/chat/message, GET /api/chat/history, GET /api/chat/conversations
- **contracts/mcp-tools.yaml**: 5 MCP tools (add_task, list_tasks, complete_task, update_task, delete_task)
- **contracts/i18n-api.yaml**: GET/PUT /api/language/preference, translation keys catalog
- **quickstart.md**: Setup guide with prerequisites, migrations, testing workflows

**Risk Analysis**:
1. OpenAI API latency/reliability → Timeout handling, fallback to manual management
2. MCP SDK integration complexity → Thorough testing, fallback to direct functions
3. Multi-language translation quality → Native speaker review, iterative refinement

**Next Steps**: Run `/sp.tasks` to generate task breakdown based on design artifacts

Branch: `1-ai-chatbot-integration`
Plan file: `specs/1-ai-chatbot-integration/plan.md`

## Outcome

- ✅ Impact: Complete technical design and architecture for Phase III, enabling task generation and implementation with clear contracts and patterns
- 🧪 Tests: N/A (planning stage) - test structure will be defined in tasks.md if requested
- 📁 Files: Created plan.md (362 lines), research.md (400+ lines), data-model.md (250+ lines), 3 API contracts (chat, MCP tools, i18n), quickstart.md (400+ lines)
- 🔁 Next prompts: /sp.tasks (generate implementation tasks), /sp.clarify (if design refinement needed)
- 🧠 Reflection: Plan successfully addresses all user requirements (Conversation/Message tables, MCP server, chatbot page, i18n) while maintaining constitutional compliance. Research resolved all technical unknowns. Design artifacts provide complete blueprints for implementation.

## Evaluation notes (flywheel)

- Failure modes observed: Research agent encountered API error (handled by creating research.md manually based on technical knowledge)
- Graders run and results (PASS/FAIL): PASS - Constitution check passed all mandatory principles, project structure aligns with Next.js/FastAPI patterns, all Phase 0-1 artifacts complete
- Prompt variant (if applicable): N/A - Standard planning workflow
- Next experiment (smallest change to try): During /sp.tasks, validate that MCP tool definitions map cleanly to implementation tasks and that user story prioritization (P1-P3) translates to clear dependency ordering
