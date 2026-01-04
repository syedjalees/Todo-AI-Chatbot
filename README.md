# 🚀 TaskFlow: The Evolution of Todo

![Project Status](https://img.shields.io/badge/Status-Active-success)
![Phase](https://img.shields.io/badge/Current_Phase-Phase_II-blue)
![Tech Stack](https://img.shields.io/badge/Stack-Next.js_|_FastAPI_|_Neon-purple)

## 📖 About The Project
**TaskFlow** is a modern, spec-driven Todo application built as part of **Hackathon II: The Evolution of Todo**. The goal is to master **Spec-Driven Development (SDD)** and **Cloud-Native AI** technologies by evolving a simple console app into a distributed, AI-powered system.

Currently, **Phase I (Console App)** and **Phase II (Full-Stack Web App)** are fully implemented.

---

## ✨ Key Features

### Phase II (Completed)
- **🔐 Secure Authentication:** User Signup, Login, and Logout using **Better Auth** with JWT.
- **📝 Task Management:**
  - Create new tasks
  - View user-specific task lists
  - **Inline Editing:** Update task titles directly from the dashboard
  - **Real-time Status:** Toggle completion with instant UI updates
  - Delete tasks gracefully
- **🎨 Modern UI/UX:** Built with **Next.js 14**, **Tailwind CSS**, and **Shadcn UI** components
- **⚡ High Performance:** Backend powered by **FastAPI** and **Neon Serverless PostgreSQL**

### Phase III (Completed) 🆕
- **🤖 AI-Powered Chatbot:** Manage tasks through natural language conversations
  - Add tasks: "Add a task to buy groceries"
  - List tasks: "Show me all my active tasks"
  - Complete tasks: "Mark the groceries task as complete"
  - Update tasks: "Change the meeting to 4pm"
  - Delete tasks: "Delete the presentation task"
- **📊 Dashboard Analytics:** Real-time statistics (Total, Active, Completed tasks)
- **🔍 Advanced Filtering:** Filter tasks by Priority, Status, and Tags
- **🌍 Multi-Language Support:** English/Urdu language switcher
  - UI translation for all labels and messages
  - AI personality adaptation based on selected language
- **💾 Persistent Chat History:** Conversations saved across sessions
- **🔧 MCP Tools:** 5 stateless tools using Official MCP SDK

---

## 🛠️ Tech Stack

| Component | Technology |
|-----------|------------|
| **Frontend** | Next.js 14 (App Router), TypeScript, Tailwind CSS, next-intl, Lucide React |
| **Backend** | Python 3.12+, FastAPI, Pydantic, OpenAI SDK, MCP SDK |
| **Database** | Neon Serverless (PostgreSQL), SQLModel (ORM) |
| **Auth** | Better Auth (JWT) |
| **AI Integration** | OpenAI GPT-4, Model Context Protocol (MCP) |
| **i18n** | next-intl (English/Urdu) |
| **DevOps** | Docker (Upcoming in Phase IV) |

---

## 🗺️ Roadmap & Progress

- [x] **Phase I:** In-Memory Python Console App
- [x] **Phase II:** Full-Stack Web Application (Next.js + FastAPI)
- [x] **Phase III:** AI-Powered Chatbot (OpenAI Agents + MCP) ✨ **NEW**
- [ ] **Phase IV:** Local Kubernetes Deployment (Minikube + Helm)
- [ ] **Phase V:** Cloud Deployment (DigitalOcean + Kafka + Dapr)

---

## 🚀 Phase III Setup (AI Chatbot)

### Prerequisites
- OpenAI API Key (get from [platform.openai.com/api-keys](https://platform.openai.com/api-keys))
- Phase II fully functional (auth, tasks, database)

### Backend Setup

1. **Install new dependencies**:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

2. **Configure environment variables** in `backend/.env`:
   ```bash
   # Add these lines:
   OPENAI_API_KEY="sk-proj-your-actual-api-key-here"
   OPENAI_MODEL="gpt-4"
   ```

3. **Run database migrations**:
   ```bash
   # Connect to your Neon database and run:
   psql $DATABASE_URL -f backend/migrations/001_create_conversation_message_tables.sql
   psql $DATABASE_URL -f backend/migrations/002_create_language_preference_table.sql
   psql $DATABASE_URL -f backend/migrations/003_extend_task_table.sql
   ```

### Frontend Setup

1. **Install new dependencies**:
   ```bash
   cd frontend
   npm install
   ```

2. **Start the application**:
   ```bash
   # Backend (terminal 1)
   cd backend
   uvicorn src.main:app --reload

   # Frontend (terminal 2)
   cd frontend
   npm run dev
   ```

3. **Access the chatbot**:
   - Navigate to `http://localhost:3000/chatbot`
   - Try: "Add a task to buy groceries"
   - Try: "Show me all my tasks"
   - Try: "Mark the groceries task as complete"

### Features to Test

- **Conversational AI**: Manage tasks via natural language
- **Dashboard Stats**: View Total/Active/Completed counts
- **Filtering**: Filter tasks by Priority and Status
- **Language Switching**: Toggle between English and Urdu
- **Chat History**: Messages persist across sessions

---