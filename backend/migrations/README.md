# Database Migrations - Phase III

## Overview

This directory contains SQL migration scripts for Phase III: AI Chatbot Integration.

## Migrations

1. **001_create_conversation_message_tables.sql**
   - Creates `conversation` table for grouping chat messages
   - Creates `message` table for storing chat history
   - Adds indexes for efficient queries

2. **002_create_language_preference_table.sql**
   - Creates `languagepreference` table for user language settings (EN/UR)

3. **003_extend_task_table.sql**
   - Extends `task` table with `priority`, `tags`, `updated_at` columns
   - Adds indexes for filtering by priority, status, tags
   - Backfills `updated_at` for existing tasks

## Running Migrations

### Option 1: Manual Execution (PostgreSQL client)

```bash
# Connect to your Neon database
psql "postgresql://user:password@host/database?sslmode=require"

# Run migrations in order
\i backend/migrations/001_create_conversation_message_tables.sql
\i backend/migrations/002_create_language_preference_table.sql
\i backend/migrations/003_extend_task_table.sql
```

### Option 2: Using psql from command line

```bash
psql $DATABASE_URL -f backend/migrations/001_create_conversation_message_tables.sql
psql $DATABASE_URL -f backend/migrations/002_create_language_preference_table.sql
psql $DATABASE_URL -f backend/migrations/003_extend_task_table.sql
```

### Option 3: Using Python script

```python
import os
from sqlalchemy import create_engine, text

DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)

migrations = [
    "backend/migrations/001_create_conversation_message_tables.sql",
    "backend/migrations/002_create_language_preference_table.sql",
    "backend/migrations/003_extend_task_table.sql"
]

with engine.connect() as conn:
    for migration_file in migrations:
        with open(migration_file, 'r') as f:
            sql = f.read()
            conn.execute(text(sql))
            conn.commit()
        print(f"✅ Executed: {migration_file}")
```

## Verification

After running migrations, verify tables exist:

```sql
-- List all tables
\dt

-- Check conversation schema
\d conversation

-- Check message schema
\d message

-- Check languagepreference schema
\d languagepreference

-- Check task columns (should include priority, tags, updated_at)
\d task

-- Check indexes
\di
```

## Rollback (if needed)

⚠️ **Warning**: These rollback scripts will delete data!

```sql
-- Rollback 003
ALTER TABLE task DROP COLUMN IF EXISTS priority;
ALTER TABLE task DROP COLUMN IF EXISTS tags;
ALTER TABLE task DROP COLUMN IF EXISTS updated_at;
DROP INDEX IF EXISTS idx_task_owner_priority;
DROP INDEX IF EXISTS idx_task_owner_completed;
DROP INDEX IF EXISTS idx_task_tags;

-- Rollback 002
DROP TABLE IF EXISTS languagepreference;

-- Rollback 001
DROP TABLE IF EXISTS message;
DROP TABLE IF EXISTS conversation;
```

## Notes

- All migrations use `IF NOT EXISTS` / `IF EXISTS` clauses for idempotency
- Migrations can be run multiple times safely
- Foreign keys cascade deletes (deleting user → deletes conversations/messages)
- Table names use lowercase (PostgreSQL convention)
- User table referenced as "user" (quoted because it's a reserved keyword)
