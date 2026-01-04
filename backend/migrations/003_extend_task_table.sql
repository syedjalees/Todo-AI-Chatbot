-- Migration 003: Extend Task table
-- Phase III: AI Chatbot Integration
-- Date: 2025-12-28

ALTER TABLE task
  ADD COLUMN IF NOT EXISTS priority VARCHAR(20) DEFAULT 'medium'
    CHECK (priority IN ('high', 'medium', 'low') OR priority IS NULL),
  ADD COLUMN IF NOT EXISTS tags JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT NOW();

-- Add indexes for filtering
CREATE INDEX IF NOT EXISTS idx_task_owner_priority ON task(owner_id, priority);
CREATE INDEX IF NOT EXISTS idx_task_owner_completed ON task(owner_id, is_completed);
CREATE INDEX IF NOT EXISTS idx_task_tags ON task USING GIN (tags);

-- Backfill updated_at for existing tasks
UPDATE task SET updated_at = created_at WHERE updated_at IS NULL;
