# Quickstart Guide: AI Chatbot Integration

**Feature**: AI Chatbot Integration (Phase III)
**Date**: 2025-12-28
**Prerequisites**: Phase II completed (FastAPI backend, Next.js frontend, Neon DB, Better Auth)

## Overview

This guide walks through setting up and testing the AI Chatbot Integration feature, including:
- Database schema migrations
- Backend MCP server and OpenAI integration
- Frontend chat interface and i18n
- Manual testing workflows

## Prerequisites

### Required Software
- **Python**: 3.12 or higher
- **Node.js**: 18 or higher
- **PostgreSQL**: Access to Neon Serverless DB (existing from Phase II)
- **Git**: For version control
- **Code Editor**: VS Code, PyCharm, or similar

### Required Accounts/Keys
- **OpenAI API Key**: Get from https://platform.openai.com/api-keys
- **Neon DB Connection**: Existing from Phase II
- **MCP SDK Access**: Python package available via pip

### Environment Setup
Ensure Phase II is working:
```bash
# Backend should start successfully
cd backend
source venv/bin/activate  # or venv\Scripts\activate on Windows
python -m uvicorn src.main:app --reload

# Frontend should start successfully
cd ../frontend
npm run dev
```

---

## Step 1: Install Dependencies

### Backend Dependencies

```bash
cd backend

# Activate virtual environment
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install new packages
pip install openai
pip install mcp
pip install python-dotenv

# Update requirements.txt
pip freeze > requirements.txt
```

### Frontend Dependencies

```bash
cd frontend

# Install i18n library
npm install next-intl

# Install if not already present
npm install axios react-intl
```

---

## Step 2: Configure Environment Variables

### Backend (.env)

Create or update `backend/.env`:

```bash
# Existing from Phase II
DATABASE_URL=postgresql://user:password@your-neon-host/your-db
SECRET_KEY=your-secret-key-here
ACCESS_TOKEN_EXPIRE_MINUTES=30

# NEW for Phase III
OPENAI_API_KEY=sk-proj-your-openai-api-key-here
OPENAI_MODEL=gpt-4  # or gpt-4-turbo, gpt-3.5-turbo
MCP_SERVER_NAME=task-management-tools
```

**How to get OPENAI_API_KEY**:
1. Go to https://platform.openai.com/api-keys
2. Sign in or create an account
3. Click "Create new secret key"
4. Copy and paste into .env file
5. **IMPORTANT**: Keep this key secret, never commit to git

### Frontend (.env.local)

Create or update `frontend/.env.local`:

```bash
# Existing from Phase II
NEXT_PUBLIC_API_URL=http://localhost:8000

# NEW for Phase III (if needed)
NEXT_PUBLIC_DEFAULT_LOCALE=en
```

---

## Step 3: Database Migrations

Run SQL migrations to add new tables and extend existing ones.

### Connect to Neon DB

Use Neon Console or a PostgreSQL client (psql, DBeaver, etc.):

```bash
# Example using psql
psql postgresql://user:password@your-neon-host/your-db
```

### Migration 001: Add Conversation and Message tables

```sql
-- Create Conversation table
CREATE TABLE IF NOT EXISTS Conversation (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  title VARCHAR(255),
  language VARCHAR(5) NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'ur')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_conversation_user_updated
ON Conversation(user_id, updated_at DESC);

-- Create Message table
CREATE TABLE IF NOT EXISTS Message (
  id SERIAL PRIMARY KEY,
  conversation_id INTEGER NOT NULL REFERENCES Conversation(id) ON DELETE CASCADE,
  sender_type VARCHAR(20) NOT NULL CHECK (sender_type IN ('user', 'assistant')),
  content TEXT NOT NULL,
  language VARCHAR(5) NOT NULL CHECK (language IN ('en', 'ur')),
  timestamp TIMESTAMP NOT NULL DEFAULT NOW(),
  metadata JSONB
);

CREATE INDEX IF NOT EXISTS idx_message_conversation_time
ON Message(conversation_id, timestamp ASC);

CREATE INDEX IF NOT EXISTS idx_message_conversation_sender
ON Message(conversation_id, sender_type);
```

### Migration 002: Add LanguagePreference table

```sql
-- Create LanguagePreference table
CREATE TABLE IF NOT EXISTS LanguagePreference (
  user_id INTEGER PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  language_code VARCHAR(5) NOT NULL DEFAULT 'en' CHECK (language_code IN ('en', 'ur')),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
```

### Migration 003: Extend Task table

```sql
-- Add new columns to Task table
ALTER TABLE Task
  ADD COLUMN IF NOT EXISTS priority VARCHAR(20) DEFAULT 'medium'
    CHECK (priority IN ('high', 'medium', 'low') OR priority IS NULL),
  ADD COLUMN IF NOT EXISTS tags JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT NOW();

-- Add indexes for filtering
CREATE INDEX IF NOT EXISTS idx_task_owner_priority ON Task(owner_id, priority);
CREATE INDEX IF NOT EXISTS idx_task_owner_completed ON Task(owner_id, is_completed);
CREATE INDEX IF NOT EXISTS idx_task_tags ON Task USING GIN (tags);

-- Backfill updated_at for existing tasks
UPDATE Task SET updated_at = created_at WHERE updated_at IS NULL;
```

### Verify Migrations

```sql
-- Check tables exist
\dt

-- Check Conversation schema
\d Conversation

-- Check Message schema
\d Message

-- Check LanguagePreference schema
\d LanguagePreference

-- Check Task columns (should include priority, tags, updated_at)
\d Task

-- Check indexes
\di
```

---

## Step 4: Backend Implementation Skeleton

Create placeholder files for Phase III backend components (will be fully implemented in `/sp.tasks`):

```bash
cd backend/src

# Create MCP module
mkdir -p mcp
touch mcp/__init__.py
touch mcp/server.py
touch mcp/tools.py
touch mcp/schemas.py

# Create services module
mkdir -p services
touch services/__init__.py
touch services/chat_service.py
touch services/stats_service.py
touch services/filter_service.py

# Create new routers
touch routers/chat.py
touch routers/stats.py
touch routers/language.py
```

---

## Step 5: Frontend Setup

### Create Translation Files

```bash
cd frontend/src

# Create locales directory
mkdir -p locales
```

Create `frontend/src/locales/en.json`:
```json
{
  "dashboard": {
    "title": "Dashboard",
    "tasks": {
      "total": "Total Tasks",
      "active": "Active",
      "completed": "Completed"
    },
    "filters": {
      "priority": "Priority",
      "status": "Status",
      "tags": "Tags",
      "all": "All",
      "high": "High",
      "medium": "Medium",
      "low": "Low"
    }
  },
  "chat": {
    "title": "Chat with AI",
    "placeholder": "Type your message...",
    "send": "Send",
    "thinking": "AI is thinking...",
    "newConversation": "New Conversation"
  },
  "tasks": {
    "add": "Add Task",
    "complete": "Mark Complete",
    "delete": "Delete",
    "priority": "Priority",
    "tags": "Tags"
  },
  "language": {
    "switcher": "Language",
    "english": "English",
    "urdu": "اردو"
  }
}
```

Create `frontend/src/locales/ur.json`:
```json
{
  "dashboard": {
    "title": "ڈیش بورڈ",
    "tasks": {
      "total": "کل کام",
      "active": "فعال",
      "completed": "مکمل"
    },
    "filters": {
      "priority": "ترجیح",
      "status": "حالت",
      "tags": "ٹیگز",
      "all": "تمام",
      "high": "زیادہ",
      "medium": "درمیانی",
      "low": "کم"
    }
  },
  "chat": {
    "title": "AI کے ساتھ چیٹ",
    "placeholder": "اپنا پیغام لکھیں...",
    "send": "بھیجیں",
    "thinking": "AI سوچ رہا ہے...",
    "newConversation": "نئی گفتگو"
  },
  "tasks": {
    "add": "کام شامل کریں",
    "complete": "مکمل کریں",
    "delete": "حذف کریں",
    "priority": "ترجیح",
    "tags": "ٹیگز"
  },
  "language": {
    "switcher": "زبان",
    "english": "English",
    "urdu": "اردو"
  }
}
```

### Create Component Skeleton

```bash
cd frontend/src

# Create chat components
mkdir -p components/chat
touch components/chat/ChatInterface.tsx
touch components/chat/MessageList.tsx
touch components/chat/MessageInput.tsx
touch components/chat/ChatSidebar.tsx

# Create dashboard components
mkdir -p components/dashboard
touch components/dashboard/TaskStatistics.tsx
touch components/dashboard/TaskFilters.tsx

# Create language components
mkdir -p components/language
touch components/language/LanguageSwitcher.tsx

# Create language context
mkdir -p contexts
touch contexts/LanguageContext.tsx

# Create chatbot page
mkdir -p app/\(main\)/chatbot
touch app/\(main\)/chatbot/page.tsx
```

---

## Step 6: Testing the Feature

### Manual Test Plan

#### Test 1: Database Schema

**Objective**: Verify all tables and indexes exist

```sql
-- Should return: conversation, message, languagepreference, task, user
SELECT tablename FROM pg_tables WHERE schemaname = 'public';

-- Should show priority, tags, updated_at columns
SELECT column_name, data_type FROM information_schema.columns
WHERE table_name = 'task';
```

**Expected**: All tables exist, Task has new columns

---

#### Test 2: Backend API Health

**Objective**: Ensure backend starts without errors

```bash
cd backend
python -m uvicorn src.main:app --reload
```

**Expected**: Server starts on http://localhost:8000, no import errors

---

#### Test 3: Frontend Build

**Objective**: Ensure frontend compiles with new dependencies

```bash
cd frontend
npm run build
```

**Expected**: Build succeeds, no TypeScript or dependency errors

---

#### Test 4: Chat Interface (POST /api/chat/message)

**Setup**: Complete implementation first via `/sp.implement`

**Test**: Send a chat message

```bash
# Get JWT token first (existing Phase II auth)
TOKEN=$(curl -X POST http://localhost:8000/api/auth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=test@example.com&password=testpass" \
  | jq -r '.access_token')

# Send chat message
curl -X POST http://localhost:8000/api/chat/message \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Add a task to buy groceries"
  }'
```

**Expected Response**:
```json
{
  "conversation_id": 1,
  "user_message_id": 1,
  "assistant_message_id": 2,
  "assistant_response": "I've added 'buy groceries' to your task list!",
  "tools_executed": ["add_task"],
  "timestamp": "2025-12-28T10:30:00Z"
}
```

---

#### Test 5: Language Preference (PUT /api/language/preference)

**Test**: Change language to Urdu

```bash
curl -X PUT http://localhost:8000/api/language/preference \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"language_code": "ur"}'
```

**Expected Response**:
```json
{
  "user_id": 1,
  "language_code": "ur",
  "updated_at": "2025-12-28T10:31:00Z"
}
```

---

#### Test 6: Dashboard Statistics (GET /api/stats)

**Test**: Retrieve task statistics

```bash
curl -X GET http://localhost:8000/api/stats \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response**:
```json
{
  "total": 5,
  "active": 3,
  "completed": 2
}
```

---

#### Test 7: Task Filtering (GET /api/tasks/?priority=high&status=active)

**Test**: Filter tasks by priority and status

```bash
curl -X GET "http://localhost:8000/api/tasks/?priority=high&status=active" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected**: Returns only high-priority, active tasks

---

#### Test 8: Frontend UI Testing

**Test**: Navigate to chatbot page

1. Start frontend: `npm run dev`
2. Login with test credentials
3. Navigate to `/chatbot`
4. Type message: "Add a task to buy milk"
5. Verify AI responds and task is created
6. Switch language to Urdu via language switcher
7. Verify UI labels change to Urdu
8. Send Urdu message: "کام شامل کریں"
9. Verify AI responds in Urdu

**Expected**: Chat interface works, language switching updates UI and AI personality

---

## Step 7: Troubleshooting

### Issue: OpenAI API Key Invalid

**Symptoms**: 401 Unauthorized from OpenAI API

**Solution**:
1. Verify OPENAI_API_KEY in backend/.env
2. Check key at https://platform.openai.com/api-keys
3. Ensure key has not expired or been revoked
4. Test key with curl:
   ```bash
   curl https://api.openai.com/v1/models \
     -H "Authorization: Bearer $YOUR_API_KEY"
   ```

---

### Issue: MCP Package Not Found

**Symptoms**: ModuleNotFoundError: No module named 'mcp'

**Solution**:
```bash
pip install mcp
# OR if using specific version:
pip install mcp==0.1.0
```

---

### Issue: Database Migration Fails

**Symptoms**: SQL syntax errors or permission denied

**Solution**:
1. Check table names match existing schema (may be lowercase: "user" not "User")
2. Verify database user has CREATE, ALTER permissions
3. Run migrations one at a time to isolate errors
4. Check existing Phase II schema with `\d` command

---

### Issue: Frontend i18n Not Working

**Symptoms**: Translation keys showing instead of translated text

**Solution**:
1. Verify locale files exist: `frontend/src/locales/{en,ur}.json`
2. Check next-intl provider in app layout
3. Ensure translation keys match between usage and files
4. Restart dev server after adding translations

---

## Step 8: Next Steps

After setup complete:

1. **Generate Tasks**: Run `/sp.tasks` to create implementation task breakdown
2. **Implement Features**: Run `/sp.implement` to execute tasks
3. **Manual Testing**: Follow test plan above for each user story
4. **Create PR**: Run `/sp.git.commit_pr` when implementation complete

---

## Reference Links

- **OpenAI API Docs**: https://platform.openai.com/docs
- **MCP SDK (Python)**: https://github.com/modelcontextprotocol/python-sdk
- **next-intl Docs**: https://next-intl-docs.vercel.app/
- **SQLModel Docs**: https://sqlmodel.tiangolo.com/
- **FastAPI Docs**: https://fastapi.tiangolo.com/

---

## Support

For issues during setup:
1. Check error messages carefully
2. Review environment variables
3. Verify Phase II is working before Phase III
4. Consult research.md for implementation patterns
5. Review data-model.md for schema details
6. Check contracts/ for API specifications

**Phase III implementation will be completed via `/sp.tasks` and `/sp.implement` commands.**
