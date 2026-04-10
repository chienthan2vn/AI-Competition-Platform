# AI Competition Platform (Eng App)

A full-stack platform for hosting and managing AI model competitions. This system allows organizers to create competitions, participants to enroll and submit models, and an automated grading engine to score submissions in isolated environments.

## 🚀 Features

- **Multi-Contest Discovery**: Browse and enroll in various AI competitions.
- **Async Grading Engine**: Securely evaluate model submissions using Docker containers.
- **Real-time Leaderboards**: Automated scoring and ranking updates.
- **Admin & Organizer Dashboards**: Full control over users, competitions, and result exports.
- **Dynamic UI**: Modern, responsive interface built with React and Tailwind CSS.

## 🛠 Tech Stack

### Backend
- **Framework**: FastAPI (Python)
- **Database**: PostgreSQL with SQLAlchemy ORM
- **Migrations**: Alembic
- **Task Queue**: Redis
- **Containerization**: Docker & Docker Compose

### Frontend
- **Framework**: React (Vite)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand & TanStack Query
- **Icons**: Lucide React

## 📦 Project Structure

```text
.
├── api/            # Python FastAPI backend
├── web/            # React frontend (Vite)
├── data/           # Shared volume for datasets and scores
└── docker-compose.yaml
```

## 🛠 Getting Started

### Prerequisites
- Docker & Docker Compose
- Python 3.10+
- Node.js 20+

### Setup with Docker (Recommended)

1. Clone the repository.
2. Build and start the services:
   ```bash
   docker-compose up --build
   ```
3. The application will be available at:
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:8000`
   - API Documentation: `http://localhost:8000/docs`

### Manual Setup

#### Backend (`/api`)
1. Create a virtual environment: `python -m venv .venv`
2. Activate it and install dependencies: `pip install -r requirements.txt`
3. Set environment variables in a `.env` file.
4. Run migrations: `alembic upgrade head`
5. Start the server: `python -m uvicorn app.main:app --reload`

#### Frontend (`/web`)
1. Install dependencies: `npm install`
2. Start development server: `npm run dev`

## 🛡 Security & Isolated Grading
The system uses a distributed grading engine that executes user-submitted code inside isolated Docker containers to ensure security and resource management.

---
*Created with focus on speed and reliability for AI researchers and organizers.*
