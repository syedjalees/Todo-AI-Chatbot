-- Migration 002: Add LanguagePreference table
-- Phase III: AI Chatbot Integration
-- Date: 2025-12-28

CREATE TABLE IF NOT EXISTS languagepreference (
  user_id INTEGER PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  language_code VARCHAR(5) NOT NULL DEFAULT 'en' CHECK (language_code IN ('en', 'ur')),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
