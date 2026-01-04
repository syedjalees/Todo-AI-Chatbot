# Data Model: AI Chatbot Integration

**Feature**: AI Chatbot Integration (Phase III)
**Date**: 2025-12-28
**Source**: Derived from [spec.md](./spec.md) functional requirements and key entities

## Overview

This document defines the database schema extensions and new entities required for Phase III. The design maintains compatibility with existing Phase 2 models (User, Task) while adding conversational AI, multi-language support, and task filtering capabilities.

## Entity Definitions

### 1. Conversation (NEW)

**Purpose**: Groups related chat messages into conversation sessions for organizational and retrieval purposes.

**Fields**:
| Field Name   | Type             | Constraints                  | Description                                    |
|--------------|------------------|------------------------------|------------------------------------------------|
| id           | Integer          | PRIMARY KEY, AUTO INCREMENT  | Unique conversation identifier                 |
| user_id      | Integer          | FOREIGN KEY (User.id), NOT NULL, INDEX | Owner of the conversation              |
| title        | String (255)     | NULLABLE                     | Optional conversation title/summary            |
| language     | String (5)       | NOT NULL, DEFAULT 'en'       | Language context (en/ur)                       |
| created_at   | DateTime         | NOT NULL, DEFAULT NOW()      | Conversation creation timestamp                |
| updated_at   | DateTime         | NOT NULL, DEFAULT NOW()      | Last message timestamp                         |

**Indexes**:
- PRIMARY: `id`
- FOREIGN KEY: `user_id` → `User.id`
- INDEX: `(user_id, updated_at DESC)` for efficient conversation listing

**Relationships**:
- **User**: Many-to-One (many conversations belong to one user)
- **Message**: One-to-Many (one conversation contains many messages)

**Validation Rules**:
- `language` must be one of: 'en', 'ur'
- `updated_at` automatically updates when new messages are added
- `user_id` cannot be changed after creation

**State Transitions**:
- Created when user sends first message
- Updated when new messages are added
- Never deleted (soft delete if needed: add `is_archived` boolean)

---

### 2. Message (NEW)

**Purpose**: Stores individual chat messages (user and AI assistant responses) with metadata for retrieval and display.

**Fields**:
| Field Name       | Type             | Constraints                  | Description                                    |
|------------------|------------------|------------------------------|------------------------------------------------|
| id               | Integer          | PRIMARY KEY, AUTO INCREMENT  | Unique message identifier                      |
| conversation_id  | Integer          | FOREIGN KEY (Conversation.id), NOT NULL, INDEX | Parent conversation    |
| sender_type      | String (20)      | NOT NULL                     | Message sender: 'user' or 'assistant'          |
| content          | Text             | NOT NULL                     | Message content (supports long text)           |
| language         | String (5)       | NOT NULL                     | Message language (en/ur)                       |
| timestamp        | DateTime         | NOT NULL, DEFAULT NOW()      | Message creation time                          |
| metadata         | JSON             | NULLABLE                     | Optional: tokens used, model version, etc.     |

**Indexes**:
- PRIMARY: `id`
- FOREIGN KEY: `conversation_id` → `Conversation.id`
- INDEX: `(conversation_id, timestamp ASC)` for chronological message retrieval
- INDEX: `(conversation_id, sender_type)` for filtering by sender

**Relationships**:
- **Conversation**: Many-to-One (many messages belong to one conversation)

**Validation Rules**:
- `sender_type` must be one of: 'user', 'assistant'
- `language` must be one of: 'en', 'ur'
- `content` cannot be empty (minimum 1 character)
- `conversation_id` cannot be changed after creation
- Messages are immutable (no updates, only inserts)

**State Transitions**:
- Created when user sends message (sender_type='user')
- Created when AI responds (sender_type='assistant')
- Never updated or deleted (append-only log)

---

### 3. LanguagePreference (NEW)

**Purpose**: Stores user's selected language for UI and AI personality adaptation.

**Fields**:
| Field Name    | Type             | Constraints                  | Description                                    |
|---------------|------------------|------------------------------|------------------------------------------------|
| user_id       | Integer          | PRIMARY KEY, FOREIGN KEY (User.id) | User identifier (one preference per user) |
| language_code | String (5)       | NOT NULL, DEFAULT 'en'       | Selected language (en/ur)                      |
| updated_at    | DateTime         | NOT NULL, DEFAULT NOW()      | Last preference change timestamp               |

**Indexes**:
- PRIMARY KEY: `user_id`
- FOREIGN KEY: `user_id` → `User.id`

**Relationships**:
- **User**: One-to-One (each user has one language preference)

**Validation Rules**:
- `language_code` must be one of: 'en', 'ur'
- `user_id` must exist in User table
- Default language is 'en' for new users

**State Transitions**:
- Created with default 'en' when user registers (or on first language change)
- Updated when user changes language via switcher
- `updated_at` timestamp refreshed on each change

---

### 4. Task (EXTENDED from Phase 2)

**Purpose**: Extend existing Task entity to support priority levels, tags, and enhanced filtering.

**New Fields**:
| Field Name   | Type             | Constraints                  | Description                                    |
|--------------|------------------|------------------------------|------------------------------------------------|
| priority     | String (20)      | NULLABLE, DEFAULT 'medium'   | Task priority: 'high', 'medium', 'low'         |
| tags         | JSON Array       | NULLABLE, DEFAULT []         | Array of tag strings for categorization        |
| updated_at   | DateTime         | NOT NULL, DEFAULT NOW()      | Last modification timestamp                    |

**Existing Fields** (from Phase 2):
| Field Name     | Type             | Constraints                  | Description                                    |
|----------------|------------------|------------------------------|------------------------------------------------|
| id             | Integer          | PRIMARY KEY, AUTO INCREMENT  | Unique task identifier                         |
| title          | String (255)     | NOT NULL, INDEX              | Task title                                     |
| description    | Text             | NULLABLE                     | Optional task description                      |
| is_completed   | Boolean          | NOT NULL, DEFAULT FALSE      | Task completion status                         |
| created_at     | DateTime         | NOT NULL, DEFAULT NOW()      | Task creation timestamp                        |
| owner_id       | Integer          | FOREIGN KEY (User.id), INDEX | Task owner                                     |

**New Indexes**:
- INDEX: `(owner_id, priority)` for priority filtering
- INDEX: `(owner_id, is_completed)` for status filtering
- GIN/JSONB INDEX (PostgreSQL): `tags` for tag array filtering

**Relationships** (unchanged):
- **User**: Many-to-One (many tasks belong to one user)

**Validation Rules**:
- `priority` must be one of: 'high', 'medium', 'low', NULL
- `tags` must be a JSON array of strings (e.g., `["work", "urgent"]`)
- `tags` array can be empty `[]`
- `updated_at` automatically updates on any field modification

**Migration Notes**:
- Existing tasks will have `priority = 'medium'`, `tags = []`, `updated_at = created_at` as defaults
- No breaking changes to existing Task schema

---

## Entity Relationship Diagram

```
User (existing)
 ├─< Conversation (1:N)
 │    └─< Message (1:N)
 ├─< Task (1:N, extended with priority/tags)
 └─── LanguagePreference (1:1)
```

**Legend**:
- `<` = One-to-Many
- `──` = One-to-One
- `(1:N)` = One to Many relationship
- `(1:1)` = One to One relationship

---

## Database Operations

### Common Queries

#### 1. Retrieve Chat History (paginated)
```sql
SELECT m.*
FROM Message m
JOIN Conversation c ON m.conversation_id = c.id
WHERE c.user_id = :user_id
  AND c.id = :conversation_id
ORDER BY m.timestamp ASC
LIMIT 50 OFFSET :offset;
```

#### 2. Filter Tasks by Multiple Criteria
```sql
SELECT t.*
FROM Task t
WHERE t.owner_id = :user_id
  AND (:priority IS NULL OR t.priority = :priority)
  AND (:is_completed IS NULL OR t.is_completed = :is_completed)
  AND (:tags IS NULL OR t.tags @> :tags::jsonb)
ORDER BY t.created_at DESC;
```

#### 3. Compute Dashboard Statistics
```sql
SELECT
  COUNT(*) as total,
  COUNT(*) FILTER (WHERE is_completed = FALSE) as active,
  COUNT(*) FILTER (WHERE is_completed = TRUE) as completed
FROM Task
WHERE owner_id = :user_id;
```

#### 4. Get User Language Preference
```sql
SELECT language_code
FROM LanguagePreference
WHERE user_id = :user_id;
```

---

## Schema Migrations

### Migration 001: Add Conversation and Message tables

```sql
CREATE TABLE Conversation (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES User(id) ON DELETE CASCADE,
  title VARCHAR(255),
  language VARCHAR(5) NOT NULL DEFAULT 'en',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_conversation_user_updated ON Conversation(user_id, updated_at DESC);

CREATE TABLE Message (
  id SERIAL PRIMARY KEY,
  conversation_id INTEGER NOT NULL REFERENCES Conversation(id) ON DELETE CASCADE,
  sender_type VARCHAR(20) NOT NULL,
  content TEXT NOT NULL,
  language VARCHAR(5) NOT NULL,
  timestamp TIMESTAMP NOT NULL DEFAULT NOW(),
  metadata JSONB,
  CONSTRAINT chk_sender_type CHECK (sender_type IN ('user', 'assistant')),
  CONSTRAINT chk_language CHECK (language IN ('en', 'ur'))
);

CREATE INDEX idx_message_conversation_time ON Message(conversation_id, timestamp ASC);
CREATE INDEX idx_message_conversation_sender ON Message(conversation_id, sender_type);
```

### Migration 002: Add LanguagePreference table

```sql
CREATE TABLE LanguagePreference (
  user_id INTEGER PRIMARY KEY REFERENCES User(id) ON DELETE CASCADE,
  language_code VARCHAR(5) NOT NULL DEFAULT 'en',
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_language_code CHECK (language_code IN ('en', 'ur'))
);
```

### Migration 003: Extend Task table

```sql
ALTER TABLE Task
  ADD COLUMN priority VARCHAR(20) DEFAULT 'medium',
  ADD COLUMN tags JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT NOW();

-- Add check constraint for priority
ALTER TABLE Task
  ADD CONSTRAINT chk_priority CHECK (priority IN ('high', 'medium', 'low') OR priority IS NULL);

-- Add indexes for filtering
CREATE INDEX idx_task_owner_priority ON Task(owner_id, priority);
CREATE INDEX idx_task_owner_completed ON Task(owner_id, is_completed);
CREATE INDEX idx_task_tags ON Task USING GIN (tags);

-- Backfill updated_at for existing tasks
UPDATE Task SET updated_at = created_at WHERE updated_at IS NULL;
```

---

## Data Integrity Rules

1. **Cascade Deletes**:
   - Deleting a User cascades to Conversations, Messages, Tasks, LanguagePreference
   - Deleting a Conversation cascades to Messages

2. **Immutable Messages**:
   - Messages are append-only (no UPDATE operations)
   - Use soft delete if message removal needed

3. **Conversation Updates**:
   - `Conversation.updated_at` must be updated via trigger when new Message is inserted

4. **Language Consistency**:
   - Message language should match Conversation language (enforced by application logic)
   - AI responses adapt to user's LanguagePreference

5. **Tag Validation**:
   - Tags must be lowercase strings
   - No duplicate tags in a single task
   - Enforced by application logic before persistence

---

## Performance Considerations

1. **Indexes**: All foreign keys and common filter fields indexed for fast queries
2. **Pagination**: Chat history and task lists paginated to handle large datasets
3. **JSONB Tags**: PostgreSQL JSONB type with GIN index for efficient tag filtering
4. **Statistics Caching**: Dashboard statistics computed on-demand (no caching in Phase III MVP)
5. **Connection Pooling**: SQLModel/SQLAlchemy connection pooling for concurrent users

---

## Notes

- All timestamps use UTC
- JSON fields use PostgreSQL JSONB for efficient querying
- Schema designed for single-user task management (no shared conversations or tasks)
- Future enhancements: conversation archival, message search, advanced tag management
