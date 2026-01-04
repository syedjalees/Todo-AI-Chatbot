# Tasks: AI Chatbot Integration

**Input**: Design documents from `specs/1-ai-chatbot-integration/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Tests are OPTIONAL - not explicitly requested in the feature specification, so test tasks are excluded per constitutional principle VI.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `backend/src/`, `frontend/src/`
- Paths shown below follow the web app structure from plan.md

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and dependency installation

- [x] T001 Install backend dependencies: openai, mcp Python packages in backend/requirements.txt
- [x] T002 [P] Install frontend dependencies: next-intl in frontend/package.json
- [x] T003 [P] Configure environment variables: Add OPENAI_API_KEY, OPENAI_MODEL to backend/.env

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T004 Run database migration 001: Create Conversation table in Neon DB with indexes
- [x] T005 Run database migration 002: Create Message table in Neon DB with indexes
- [x] T006 Run database migration 003: Create LanguagePreference table in Neon DB
- [x] T007 Run database migration 004: Extend Task table with priority, tags, updated_at columns and indexes
- [x] T008 [P] Add Conversation model to backend/src/models.py with SQLModel
- [x] T009 [P] Add Message model to backend/src/models.py with SQLModel
- [x] T010 [P] Add LanguagePreference model to backend/src/models.py with SQLModel
- [x] T011 Extend Task model in backend/src/models.py: add priority, tags, updated_at fields
- [x] T012 [P] Create translation files: frontend/src/locales/en.json with dashboard, chat, tasks, language keys
- [x] T013 [P] Create translation files: frontend/src/locales/ur.json with Urdu translations
- [x] T014 Configure next-intl provider in frontend/src/app/layout.tsx with locale support
- [x] T015 [P] Create backend/src/mcp/__init__.py module initialization
- [x] T016 [P] Create backend/src/services/__init__.py module initialization

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Conversational Task Management (Priority: P1) 🎯 MVP

**Goal**: Enable natural language task operations via AI assistant (add, list, complete, update, delete tasks)

**Independent Test**: Open chat interface, type natural language commands ("add a task to buy groceries", "show my tasks", "mark groceries as complete"), verify tasks are created/modified in database

### Implementation for User Story 1

- [x] T017 [P] [US1] Implement MCP tool schemas in backend/src/mcp/schemas.py for 5 tools (add_task, list_tasks, complete_task, update_task, delete_task)
- [x] T018 [P] [US1] Implement add_task tool in backend/src/mcp/tools.py with user_id context injection
- [x] T019 [P] [US1] Implement list_tasks tool in backend/src/mcp/tools.py with filter support (status, priority, tags)
- [x] T020 [P] [US1] Implement complete_task tool in backend/src/mcp/tools.py with ownership validation
- [x] T021 [P] [US1] Implement update_task tool in backend/src/mcp/tools.py with field updates (title, priority, tags)
- [x] T022 [P] [US1] Implement delete_task tool in backend/src/mcp/tools.py with ownership validation
- [x] T023 [US1] Initialize MCP server in backend/src/mcp/server.py using Official MCP SDK with tool registration
- [x] T024 [US1] Implement chat_service.py in backend/src/services/ with message persistence and conversation management
- [x] T025 [US1] Implement OpenAI integration in chat_service.py: map MCP tools to OpenAI function definitions
- [x] T026 [US1] Implement chat message handling in chat_service.py: 2-step flow (function call → tool execution → result feedback)
- [x] T027 [US1] Create chat router in backend/src/routers/chat.py with POST /api/chat/message endpoint
- [x] T028 [US1] Implement GET /api/chat/history endpoint in backend/src/routers/chat.py with pagination
- [x] T029 [US1] Implement GET /api/chat/conversations endpoint in backend/src/routers/chat.py
- [x] T030 [US1] Register chat router in backend/src/main.py with /api/chat prefix
- [x] T031 [P] [US1] Create ChatInterface component in frontend/src/components/chat/ChatInterface.tsx with message display and input
- [x] T032 [P] [US1] Create MessageList component in frontend/src/components/chat/MessageList.tsx with sender differentiation (user/assistant)
- [x] T033 [P] [US1] Create MessageInput component in frontend/src/components/chat/MessageInput.tsx with send functionality
- [x] T034 [P] [US1] Create ChatSidebar component in frontend/src/components/chat/ChatSidebar.tsx with conversation list
- [x] T035 [US1] Create chatbot page in frontend/src/app/(main)/chatbot/page.tsx integrating ChatInterface
- [x] T036 [US1] Implement chat API integration in frontend: POST /api/chat/message with message state management
- [x] T037 [US1] Add error handling in chat interface: display friendly errors for AI service failures or timeouts

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently - users can manage tasks via conversational AI

---

## Phase 4: User Story 2 - Enhanced Dashboard with Statistics and Filters (Priority: P2)

**Goal**: Display task statistics (Total/Active/Completed) and enable filtering by Priority, Status, Tags

**Independent Test**: Navigate to dashboard, verify statistics show correct counts, apply filters (Priority=High, Status=Active), confirm task list updates correctly

### Implementation for User Story 2

- [x] T038 [P] [US2] Implement stats_service.py in backend/src/services/ with dashboard statistics computation (total, active, completed counts)
- [x] T039 [P] [US2] Implement filter_service.py in backend/src/services/ with multi-filter query logic (priority + status + tags)
- [x] T040 [US2] Create stats router in backend/src/routers/stats.py with GET /api/stats endpoint
- [x] T041 [US2] Extend tasks router in backend/src/routers/tasks.py: add query parameters (priority, status, tags) to GET /api/tasks/
- [x] T042 [US2] Register stats router in backend/src/main.py with /api/stats prefix
- [x] T043 [P] [US2] Create TaskStatistics component in frontend/src/components/dashboard/TaskStatistics.tsx displaying Total, Active, Completed
- [x] T044 [P] [US2] Create TaskFilters component in frontend/src/components/dashboard/TaskFilters.tsx with Priority, Status, Tags dropdowns
- [x] T045 [US2] Extend dashboard page in frontend/src/app/(main)/dashboard/page.tsx: integrate TaskStatistics and TaskFilters components
- [x] T046 [US2] Implement statistics API integration in dashboard: GET /api/stats with real-time updates
- [x] T047 [US2] Implement filter API integration in dashboard: update GET /api/tasks/ with filter query parameters
- [x] T048 [US2] Add filter state management in dashboard: handle multiple simultaneous filters (e.g., Priority=High AND Status=Active)

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently - conversational AI + enhanced dashboard

---

## Phase 5: User Story 3 - Multi-Language Support with AI Personality Adaptation (Priority: P3)

**Goal**: Language switcher (EN/UR) affecting UI labels and AI assistant's communication style

**Independent Test**: Toggle language switcher to Urdu, verify UI translates, send Urdu message to AI, verify AI responds in Urdu with culturally appropriate tone

### Implementation for User Story 3

- [x] T049 [P] [US3] Create language router in backend/src/routers/language.py with GET /api/language/preference endpoint
- [x] T050 [P] [US3] Implement PUT /api/language/preference endpoint in backend/src/routers/language.py
- [x] T051 [US3] Register language router in backend/src/main.py with /api/language prefix
- [x] T052 [US3] Implement language preference persistence in language router: create/update LanguagePreference records
- [x] T053 [US3] Add system prompt selection logic in backend/src/services/chat_service.py: EN prompt vs UR prompt based on user language
- [x] T054 [US3] Define English system prompt in chat_service.py: concise, professional tone
- [x] T055 [US3] Define Urdu system prompt in chat_service.py: formal register, culturally appropriate phrasing
- [x] T056 [P] [US3] Create LanguageSwitcher component in frontend/src/components/language/LanguageSwitcher.tsx with EN/UR toggle
- [x] T057 [P] [US3] Create LanguageContext in frontend/src/contexts/LanguageContext.tsx for language state management
- [x] T058 [US3] Integrate LanguageSwitcher in frontend layout or dashboard header
- [x] T059 [US3] Implement language preference API integration: GET /api/language/preference on page load
- [x] T060 [US3] Implement language switching API integration: PUT /api/language/preference when user changes language
- [x] T061 [US3] Update chat interface to include current language in message requests for AI personality adaptation
- [x] T062 [US3] Add language persistence: retrieve preference on login, restore UI language automatically

**Checkpoint**: All user stories (US1, US2, US3) should now work independently with multi-language support layered over existing features

---

## Phase 6: User Story 4 - Persistent Chat History (Priority: P3)

**Goal**: Store and retrieve conversation history across sessions

**Independent Test**: Have conversation with AI, log out, log back in, verify previous messages are displayed in chat interface

### Implementation for User Story 4

- [x] T063 [US4] Implement conversation creation logic in backend/src/services/chat_service.py: auto-create Conversation on first message
- [x] T064 [US4] Implement message persistence in chat_service.py: save both user and AI messages to Message table
- [x] T065 [US4] Implement chat history retrieval in chat_service.py: GET /api/chat/history with pagination (50 messages per page)
- [x] T066 [US4] Implement conversation listing in chat_service.py: GET /api/chat/conversations ordered by updated_at
- [x] T067 [US4] Add conversation ID tracking in frontend chat interface: maintain current conversation context
- [x] T068 [US4] Implement chat history loading on page load: fetch latest 50 messages from GET /api/chat/history
- [x] T069 [US4] Implement progressive message loading: scroll-up triggers pagination for older messages
- [x] T070 [US4] Add conversation switching in ChatSidebar: click conversation to load its history
- [x] T071 [US4] Implement new conversation button in chat interface: create fresh conversation on click

**Checkpoint**: All user stories complete - conversational AI with dashboard enhancements, multi-language support, and persistent chat history

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and final refinements

- [x] T072 [P] Add loading indicators for AI thinking state in chat interface (MessageInput component)
- [x] T073 [P] Add error toast notifications for API failures in dashboard and chat pages
- [x] T074 [P] Implement empty state messages for dashboard filters (no matching tasks)
- [x] T075 [P] Add confirmation dialog for task deletion via AI commands
- [x] T076 Implement timeout handling for OpenAI API calls: 5-second timeout with retry logic in chat_service.py
- [x] T077 Add AI response validation in chat_service.py: ensure tool results are valid before sending to user
- [x] T078 Optimize dashboard statistics query: use single SQL query with COUNT FILTER in stats_service.py
- [x] T079 Add JSONB index optimization for tags filtering in filter_service.py queries
- [x] T080 [P] Update README.md with Phase III setup instructions (OpenAI API key, MCP SDK, i18n)
- [x] T081 [P] Test end-to-end workflow: signup → add tasks via chat → filter dashboard → switch language → verify persistence

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-6)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3 → P3)
- **Polish (Phase 7)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Independent of US1 (but benefits from existing Task API)
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - Integrates with US1 (chat) and US2 (dashboard) but independently testable
- **User Story 4 (P3)**: Can start after Foundational (Phase 2) - Extends US1 (chat) but independently testable

### Within Each User Story

- MCP tools (T017-T022) before MCP server (T023)
- Chat service (T024-T026) before chat router (T027-T029)
- Backend routers registered in main.py after router implementation
- Frontend components can be built in parallel if marked [P]
- API integration tasks depend on backend endpoints being complete
- Core implementation before integration with other stories

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel (T002, T003)
- All Foundational model tasks marked [P] can run in parallel (T008, T009, T010, T012, T013, T015, T016)
- Within US1: MCP tools (T017-T022), frontend components (T031-T034) can run in parallel
- Within US2: Backend services (T038, T039), frontend components (T043, T044) can run in parallel
- Within US3: Backend router endpoints (T049, T050), frontend components (T056, T057) can run in parallel
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- Polish tasks marked [P] (T072-T075, T080, T081) can run in parallel

---

## Parallel Example: User Story 1

```bash
# Launch MCP tools in parallel:
Task T018: "Implement add_task tool in backend/src/mcp/tools.py"
Task T019: "Implement list_tasks tool in backend/src/mcp/tools.py"
Task T020: "Implement complete_task tool in backend/src/mcp/tools.py"
Task T021: "Implement update_task tool in backend/src/mcp/tools.py"
Task T022: "Implement delete_task tool in backend/src/mcp/tools.py"

# Launch frontend components in parallel:
Task T031: "Create ChatInterface component in frontend/src/components/chat/ChatInterface.tsx"
Task T032: "Create MessageList component in frontend/src/components/chat/MessageList.tsx"
Task T033: "Create MessageInput component in frontend/src/components/chat/MessageInput.tsx"
Task T034: "Create ChatSidebar component in frontend/src/components/chat/ChatSidebar.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001-T003)
2. Complete Phase 2: Foundational (T004-T016) - CRITICAL - blocks all stories
3. Complete Phase 3: User Story 1 (T017-T037)
4. **STOP and VALIDATE**: Test User Story 1 independently
   - Test: "Add a task to buy groceries" → verify task created
   - Test: "Show my tasks" → verify AI lists tasks
   - Test: "Mark groceries as complete" → verify task updated
   - Test: "Delete the groceries task" → verify task removed
5. Deploy/demo MVP if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready (T001-T016)
2. Add User Story 1 → Test independently → Deploy/Demo (MVP - conversational task management)
3. Add User Story 2 → Test independently → Deploy/Demo (dashboard enhancements)
4. Add User Story 3 → Test independently → Deploy/Demo (multi-language support)
5. Add User Story 4 → Test independently → Deploy/Demo (persistent chat history)
6. Add Polish → Final testing → Production release

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together (T001-T016)
2. Once Foundational is done:
   - **Developer A**: User Story 1 (T017-T037) - Conversational AI
   - **Developer B**: User Story 2 (T038-T048) - Dashboard enhancements
   - **Developer C**: User Story 3 (T049-T062) - Multi-language support
   - **Developer D**: User Story 4 (T063-T071) - Chat history persistence
3. Stories complete and integrate independently
4. Team converges on Polish phase (T072-T081)

---

## Task Count Summary

- **Total Tasks**: 81
- **Setup Phase**: 3 tasks
- **Foundational Phase**: 13 tasks (BLOCKING)
- **User Story 1 (P1)**: 21 tasks (conversational task management - MVP)
- **User Story 2 (P2)**: 11 tasks (dashboard statistics and filters)
- **User Story 3 (P3)**: 14 tasks (multi-language support)
- **User Story 4 (P3)**: 9 tasks (persistent chat history)
- **Polish Phase**: 10 tasks (cross-cutting concerns)

**Parallel Tasks**: 35 tasks marked [P] can run in parallel within their phases

---

## Notes

- [P] tasks = different files, no dependencies on incomplete work
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Database migrations (T004-T007) must run sequentially in order
- MCP server initialization (T023) depends on all tools being implemented (T017-T022)
- Chat router registration (T030) depends on router implementation (T027-T029)
- Tests are NOT included per constitutional principle VI (tests not requested in spec)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
