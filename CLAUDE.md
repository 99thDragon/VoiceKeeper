# CLAUDE.md - VoiceKeeper Project Instructions

## Project Overview

VoiceKeeper is an AI voice preservation system that allows users to record voice samples, train a personalized AI voice model, and generate speech from typed text in their own voice. Built as an 8-week AI boot camp final project with a 2-week development timeline.

**Target users:** People facing voice loss (ALS, cancer, vocal cord damage) or anyone wanting to preserve their voice.

## Tech Stack

- **Backend:** FastAPI (Python), Celery + Redis (task queue), SQLite (MVP DB)
- **AI/ML:** Coqui TTS (XTTS v2), PyTorch, librosa, soundfile, pydub
- **Frontend:** Next.js 14+ (App Router), TypeScript, Tailwind CSS, Web Audio API / RecordRTC, Wavesurfer.js
- **DevOps:** Docker Compose (Redis), local filesystem storage (MVP)

## Project Structure

```
voicekeeper/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entry point
│   │   ├── api/routes/          # voices.py, samples.py, generate.py
│   │   ├── models/              # voice_profile.py, generation.py
│   │   ├── services/            # audio_processor.py, voice_trainer.py, tts_engine.py
│   │   └── core/                # config.py, database.py
│   ├── tasks/training_tasks.py  # Celery background jobs
│   ├── requirements.txt
│   ├── Dockerfile
│   └── docker-compose.yml
├── frontend/
│   ├── app/                     # Next.js App Router pages
│   │   ├── page.tsx             # Home
│   │   ├── record/page.tsx      # Voice sampling interface
│   │   ├── generate/page.tsx    # Text-to-speech interface
│   │   └── voices/page.tsx      # Voice profile management
│   ├── components/              # AudioRecorder, AudioPlayer, VoiceCard, TrainingProgress
│   ├── lib/api.ts               # API client
│   └── package.json
├── models/                      # Trained voice models storage
├── uploads/                     # Audio samples storage
└── generated/                   # Generated audio files
```

## Key Commands

```bash
# Backend
cd backend && python -m venv venv && venv\Scripts\activate  # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# Frontend
cd frontend
npm install
npm run dev  # runs on port 3000

# Redis (via Docker)
docker compose up -d redis

# Celery worker
celery -A tasks.training_tasks worker --loglevel=info
```

## Core Workflow

1. **Record/Upload** voice samples (30-50 sentences) via `/record` page
2. **Train** a personalized voice model via background Celery task
3. **Generate** speech from text via `/generate` page
4. **Download** generated audio files

## API Endpoints

- `POST /api/samples` - Upload audio sample
- `POST /api/voices` - Create voice profile
- `GET /api/voices` - List voice profiles
- `POST /api/voices/{id}/train` - Start training
- `GET /api/voices/{id}/training-status` - Check training progress
- `POST /api/generate` - Generate speech from text

## Development Guidelines

- **Platform:** Windows (use `venv\Scripts\activate`, backslash paths)
- **Audio format:** WAV, 22050 Hz, mono for training; accept WAV/MP3 uploads
- **Python style:** Type hints, async endpoints, Pydantic models for validation
- **Frontend style:** TypeScript strict, functional components, Tailwind utility classes
- **Error handling:** Always return proper HTTP status codes; user-friendly error messages on frontend
- **Keep it simple:** MVP first - avoid over-engineering. Done > perfect.

## Performance Targets

- Training time: < 30 minutes (with GPU)
- Inference: < 5 seconds per sentence
- UI response: < 200ms for interactions

## Important Notes

- This project does NOT have a git repository initialized yet
- GPU is optional but significantly speeds up training; can use Modal/RunPod as alternatives
- Coqui TTS XTTS v2 is the primary voice cloning engine; Tortoise TTS or Bark are fallback options
- SQLite for MVP; upgrade to PostgreSQL later if needed
- Local filesystem for file storage; upgrade to S3/MinIO for production
