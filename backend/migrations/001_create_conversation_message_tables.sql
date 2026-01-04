-- Migration 001: Add Conversation and Message tables
-- Phase III: AI Chatbot Integration
-- Date: 2025-12-28

CREATE TABLE IF NOT EXISTS conversation (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  title VARCHAR(255),
  language VARCHAR(5) NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'ur')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_conversation_user_updated
ON conversation(user_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS message (
  id SERIAL PRIMARY KEY,
  conversation_id INTEGER NOT NULL REFERENCES conversation(id) ON DELETE CASCADE,
  sender_type VARCHAR(20) NOT NULL CHECK (sender_type IN ('user', 'assistant')),
  content TEXT NOT NULL,
  language VARCHAR(5) NOT NULL CHECK (language IN ('en', 'ur')),
  timestamp TIMESTAMP NOT NULL DEFAULT NOW(),
  metadata JSONB
);

CREATE INDEX IF NOT EXISTS idx_message_conversation_time
ON message(conversation_id, timestamp ASC);

CREATE INDEX IF NOT EXISTS idx_message_conversation_sender
ON message(conversation_id, sender_type);
