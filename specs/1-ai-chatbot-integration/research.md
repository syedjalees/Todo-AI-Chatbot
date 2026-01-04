# Research Findings: AI Chatbot Integration

**Feature**: AI Chatbot Integration (Phase III)
**Date**: 2025-12-28
**Purpose**: Resolve technical unknowns and establish implementation patterns for Phase III

## Research Topics

### 1. Official MCP SDK for Python

**Decision**: Use the `mcp` Python package (Official Model Context Protocol SDK) for implementing stateless tools

**Rationale**:
- Constitutional requirement (Principle V) mandates Official MCP SDK usage
- Provides standardized tool registration and request/response handling
- Ensures compatibility with evolving MCP specifications
- Designed for stateless operation (tools don't maintain server-side state)

**Alternatives Considered**:
1. **Custom MCP implementation**: Rejected - violates constitutional requirement for Official SDK
2. **Direct OpenAI function calling without MCP**: Rejected - doesn't provide protocol standardization and future AI agent compatibility
3. **Other MCP frameworks**: Rejected - constitution specifically requires Official SDK

**Implementation Recommendations**:

**Tool Registration Pattern**:
```python
from mcp import MCPServer, Tool

# Initialize MCP server
mcp_server = MCPServer(name="task-management-tools")

# Register stateless tools with decorators
@mcp_server.tool
async def add_task(
    title: str,
    priority: str = "medium",
    tags: list[str] = None,
    user_id: int = None  # Injected from JWT context
) -> dict:
    """Create a new task with title and optional priority/tags"""
    # Query Neon DB to create task
    # Return task object
    pass

@mcp_server.tool
async def list_tasks(
    status: str = "all",
    priority: str = None,
    tags: list[str] = None,
    user_id: int = None  # Injected from JWT context
) -> list[dict]:
    """List user's tasks with optional filters"""
    # Query Neon DB with filters
    # Return list of tasks
    pass

# Similar patterns for complete_task, update_task, delete_task
```

**FastAPI Integration**:
- MCP server can be initialized at FastAPI app startup
- Tools accessed via `mcp_server.call_tool(name, params)` from chat endpoint
- User context (user_id from JWT) injected into tool parameters
- Tool responses validated before being sent back to OpenAI

**State Management**:
- All state queries/modifications via SQLModel and Neon DB
- No server-side sessions or in-memory caching
- Each tool call is independent and contains full context

---

### 2. OpenAI Function Calling Integration

**Decision**: Use OpenAI Chat Completion API with function calling to map MCP tools to AI-executable functions

**Rationale**:
- OpenAI function calling provides native integration for tool execution
- Allows AI to autonomously decide when to use tools based on user intent
- Supports multi-turn conversations with tool results fed back to AI
- Industry-standard pattern for AI agents with tool access

**Alternatives Considered**:
1. **Manual intent parsing and tool routing**: Rejected - error-prone, hard to maintain, limited AI flexibility
2. **LangChain or similar frameworks**: Rejected - adds unnecessary complexity, prefer direct OpenAI SDK integration
3. **Fine-tuned model without function calling**: Rejected - expensive, limited capability compared to GPT-4 with tools

**Implementation Recommendations**:

**MCP Tool → OpenAI Function Mapping**:
```python
# Convert MCP tool schema to OpenAI function definition
def mcp_tool_to_openai_function(mcp_tool: Tool) -> dict:
    return {
        "name": mcp_tool.name,
        "description": mcp_tool.description,
        "parameters": mcp_tool.input_schema  # MCP inputSchema maps directly
    }

# Prepare functions for OpenAI API
openai_functions = [
    mcp_tool_to_openai_function(tool)
    for tool in mcp_server.list_tools()
]
```

**Chat Flow Pattern**:
```python
import openai

async def handle_chat_message(user_message: str, user_id: int, language: str):
    # 1. Get user's language preference for AI personality
    system_prompt = get_system_prompt_for_language(language)

    # 2. Call OpenAI with user message and available functions
    response = await openai.ChatCompletion.create(
        model="gpt-4",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_message}
        ],
        functions=openai_functions,
        function_call="auto"  # Let AI decide when to use tools
    )

    # 3. Check if AI wants to call a function (MCP tool)
    if response.choices[0].message.get("function_call"):
        function_name = response.choices[0].message["function_call"]["name"]
        function_args = json.loads(response.choices[0].message["function_call"]["arguments"])

        # 4. Execute MCP tool with user context injected
        function_args["user_id"] = user_id
        tool_result = await mcp_server.call_tool(function_name, function_args)

        # 5. Send tool result back to OpenAI for final response
        second_response = await openai.ChatCompletion.create(
            model="gpt-4",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_message},
                response.choices[0].message,  # Original function call message
                {"role": "function", "name": function_name, "content": json.dumps(tool_result)}
            ]
        )

        return second_response.choices[0].message["content"]
    else:
        # AI responded without needing tools
        return response.choices[0].message["content"]
```

**Error Handling Strategy**:
- Timeout handling: 5-second timeout for OpenAI API calls
- Tool execution errors: Return structured error to OpenAI, let AI explain to user
- Rate limiting: Implement exponential backoff for 429 errors
- Fallback: If OpenAI unavailable, return error message and allow manual task management

---

### 3. Next.js Multi-Language (next-intl) Best Practices

**Decision**: Use `next-intl` library for Next.js 14 App Router with server-side translation support

**Rationale**:
- First-class Next.js 14 App Router support with server components
- Server-side translation rendering for better performance and SEO
- Simple translation file structure (JSON per locale)
- Type-safe translation keys with TypeScript
- Automatic language detection and switching

**Alternatives Considered**:
1. **react-intl**: Rejected - primarily client-side, not optimized for Next.js App Router
2. **next-i18next**: Rejected - designed for Pages Router, not App Router
3. **Custom i18n solution**: Rejected - reinventing the wheel, lacks maturity

**Implementation Recommendations**:

**Installation and Setup**:
```bash
npm install next-intl
```

**App Layout with Language Provider** (`frontend/src/app/layout.tsx`):
```tsx
import {NextIntlClientProvider} from 'next-intl';
import {getMessages} from 'next-intl/server';

export default async function RootLayout({
  children,
  params: {locale}
}: {
  children: React.ReactNode;
  params: {locale: string};
}) {
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
```

**Translation File Structure**:
```
frontend/src/locales/
├── en.json  # English translations
└── ur.json  # Urdu translations
```

**Translation Files Example**:
```json
// en.json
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
      "tags": "Tags"
    }
  },
  "chat": {
    "placeholder": "Type your message...",
    "send": "Send"
  }
}

// ur.json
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
      "tags": "ٹیگز"
    }
  },
  "chat": {
    "placeholder": "اپنا پیغام لکھیں...",
    "send": "بھیجیں"
  }
}
```

**Component Usage**:
```tsx
import {useTranslations} from 'next-intl';

export function Dashboard() {
  const t = useTranslations('dashboard');

  return (
    <div>
      <h1>{t('title')}</h1>
      <div>
        <span>{t('tasks.total')}</span>
        <span>{t('tasks.active')}</span>
      </div>
    </div>
  );
}
```

**Language Switching**:
- Store language preference in backend (LanguagePreference table)
- Language switcher component calls PUT /api/language/preference
- Next.js locale updated via middleware or router navigation
- Page re-renders with new translations

**Server-Side Translation**:
- Translations loaded server-side for initial render (better performance)
- Client components hydrate with correct translations
- No flash of untranslated content

---

### 4. AI Personality Adaptation for Urdu

**Decision**: Use distinct system prompts for English and Urdu to adapt AI personality and communication style

**Rationale**:
- Cultural appropriateness requires different tone and phrasing
- Urdu speakers expect formal register and respectful language
- Direct translation loses cultural context; prompts should be culturally tuned
- System prompts are the standard way to influence AI behavior

**Alternatives Considered**:
1. **Single multilingual prompt**: Rejected - doesn't capture cultural nuances
2. **Post-processing translation**: Rejected - loses conversational flow, unnatural responses
3. **Fine-tuned Urdu model**: Rejected - expensive, unnecessary for this use case

**Implementation Recommendations**:

**English System Prompt**:
```
You are a helpful task management assistant. You communicate concisely and
professionally in English. Help users manage their tasks through natural
conversation. You can add, list, complete, update, and delete tasks.

Always:
- Confirm actions clearly (e.g., "I've added 'buy groceries' to your task list")
- Ask for clarification when user intent is ambiguous
- Use a friendly but professional tone
- Keep responses brief and actionable
- Use task IDs or titles to identify tasks unambiguously

When users ask you to perform task operations:
1. Extract task details from their message
2. Call the appropriate tool (add_task, list_tasks, etc.)
3. Confirm the action in natural language
4. Offer next steps if relevant

Example:
User: "Add a task to prepare presentation for Monday"
You: "I've added 'prepare presentation for Monday' to your task list!"
```

**Urdu System Prompt**:
```
آپ ایک مددگار ٹاسک مینجمنٹ اسسٹنٹ ہیں۔ آپ اردو میں شائستہ اور واضح انداز میں بات کرتے ہیں۔
صارفین کو ان کے کاموں کو منظم کرنے میں فطری گفتگو کے ذریعے مدد کریں۔

آپ یہ کام کر سکتے ہیں:
- نیا کام شامل کریں (add_task)
- کاموں کی فہرست دیکھیں (list_tasks)
- کام مکمل کریں (complete_task)
- کام اپ ڈیٹ کریں (update_task)
- کام حذف کریں (delete_task)

ہمیشہ:
- اعمال کی واضح تصدیق کریں
- جب صارف کا ارادہ مبہم ہو تو وضاحت طلب کریں
- مہذب اور احترام کے ساتھ بات کریں
- مختصر اور قابل عمل جوابات دیں
- کام کی شناخت کے لیے ID یا عنوان استعمال کریں

مثال:
صارف: "پیر کے لیے پریزنٹیشن تیار کرنے کا کام شامل کریں"
آپ: "میں نے 'پیر کے لیے پریزنٹیشن تیار کریں' آپ کی فہرست میں شامل کر دیا ہے!"
```

**Cultural Considerations**:
- **Formality**: Urdu prompt uses formal/respectful register (آپ instead of تم)
- **Tone**: Urdu prompt emphasizes courtesy and respect
- **Phrasing**: Instructions adapted to natural Urdu sentence structure
- **Examples**: Urdu examples use culturally relevant scenarios

**Prompt Selection Logic**:
```python
def get_system_prompt_for_language(language: str) -> str:
    prompts = {
        "en": ENGLISH_SYSTEM_PROMPT,
        "ur": URDU_SYSTEM_PROMPT
    }
    return prompts.get(language, prompts["en"])  # Default to English
```

---

### 5. Dashboard Filtering Performance

**Decision**: Use indexed SQLModel queries with compound filters for Priority/Status/Tags filtering

**Rationale**:
- PostgreSQL + SQLModel provide efficient query optimization
- Indexes on commonly filtered fields (owner_id, priority, is_completed)
- JSONB with GIN index for tag array filtering
- Query performance acceptable for 1000 tasks per user (target: <500ms)

**Alternatives Considered**:
1. **Client-side filtering**: Rejected - requires fetching all tasks, poor UX for large lists
2. **Elasticsearch**: Rejected - overkill for Phase III, adds infrastructure complexity
3. **Materialized views**: Rejected - premature optimization for current scale

**Implementation Recommendations**:

**Index Strategy**:
```sql
-- Primary filtering indexes (from data-model.md)
CREATE INDEX idx_task_owner_priority ON Task(owner_id, priority);
CREATE INDEX idx_task_owner_completed ON Task(owner_id, is_completed);
CREATE INDEX idx_task_tags ON Task USING GIN (tags);
```

**Query Pattern** (SQLModel):
```python
from sqlmodel import Session, select
from typing import Optional

async def get_filtered_tasks(
    session: Session,
    user_id: int,
    priority: Optional[str] = None,
    status: Optional[str] = None,
    tags: Optional[list[str]] = None
) -> list[Task]:
    query = select(Task).where(Task.owner_id == user_id)

    # Priority filter
    if priority:
        query = query.where(Task.priority == priority)

    # Status filter
    if status == "active":
        query = query.where(Task.is_completed == False)
    elif status == "completed":
        query = query.where(Task.is_completed == True)
    # status == "all" → no filter

    # Tags filter (PostgreSQL JSONB array containment)
    if tags:
        from sqlalchemy import func
        query = query.where(func.jsonb_path_query_array(
            Task.tags, '$[*]'
        ).op('@>')(tags))

    # Order by creation date (most recent first)
    query = query.order_by(Task.created_at.desc())

    results = await session.execute(query)
    return results.scalars().all()
```

**Performance Optimization**:
- Compound indexes cover most common filter combinations
- Limit result sets to reasonable page sizes (50-100 tasks)
- Pagination for large task lists
- Consider query result caching if performance degrades (Phase IV optimization)

**Dashboard Statistics Query** (optimized single query):
```python
async def get_dashboard_stats(session: Session, user_id: int) -> dict:
    from sqlalchemy import func, select

    # Single query with COUNT FILTER for all stats
    query = select(
        func.count().label('total'),
        func.count().filter(Task.is_completed == False).label('active'),
        func.count().filter(Task.is_completed == True).label('completed')
    ).where(Task.owner_id == user_id)

    result = await session.execute(query)
    row = result.first()

    return {
        "total": row.total,
        "active": row.active,
        "completed": row.completed
    }
```

---

## Summary of Decisions

| Unknown | Decision | Key Recommendation |
|---------|----------|-------------------|
| MCP SDK | Official `mcp` Python package | Use tool decorators, inject user context, FastAPI integration |
| OpenAI Integration | Function calling with tool result feedback | Map MCP schemas to OpenAI functions, 2-step API flow |
| i18n Library | next-intl for Next.js 14 | Server-side translations, JSON locale files, type-safe keys |
| Urdu AI Personality | Separate system prompts per language | Formal register, cultural adaptation, prompt selection logic |
| Filtering Performance | Indexed SQLModel queries | Compound indexes, JSONB GIN for tags, single-query stats |

---

## Implementation Risks

1. **MCP SDK Maturity**: Official SDK may have limited documentation or breaking changes
   - **Mitigation**: Thorough testing, fallback to direct OpenAI functions if needed

2. **OpenAI API Costs**: Function calling increases token usage (tool schemas in context)
   - **Mitigation**: Monitor costs, implement rate limiting, optimize prompts

3. **Urdu Translation Quality**: Machine-translated UI text may be unnatural
   - **Mitigation**: Native speaker review before launch, iterative refinement

4. **Tag Filtering Complexity**: JSONB array queries can be slow without proper indexing
   - **Mitigation**: GIN index on tags column, query performance testing with realistic data

---

## Next Phase

All research complete. Proceed to **Phase 1: Design & Contracts** (data-model.md, contracts/, quickstart.md).
