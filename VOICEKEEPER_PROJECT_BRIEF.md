# VoiceKeeper - AI Voice Preservation System
## Project Brief for Claude Code

**Duration:** 2 weeks  
**Goal:** Build a full-stack AI application that preserves and restores people's natural speaking voices  
**Target Users:** People facing voice loss (ALS, cancer, vocal cord damage) or anyone wanting to preserve their voice

---

## Project Overview

VoiceKeeper allows users to:
1. Record or upload voice samples (30-50 short sentences)
2. Train a personalized AI voice model
3. Type any text and hear it spoken in their own voice
4. Download generated audio files

This is a **technical showcase** combining AI/ML, full-stack development, and real-world impact for an 8-week AI boot camp final project.

---

## Technical Stack

### Core AI/ML
- **Primary TTS Engine:** Coqui TTS (XTTS v2) - open source, fine-tunable, high quality voice cloning
- **Alternative:** Tortoise TTS or Bark if XTTS doesn't work well
- **Audio Processing:** librosa, soundfile, pydub
- **ML Framework:** PyTorch

### Backend
- **API Framework:** FastAPI (async, perfect for ML inference)
- **Task Queue:** Celery + Redis (for background training jobs)
- **Database:** SQLite for MVP (upgrade to PostgreSQL later)
- **Storage:** Local filesystem for MVP (S3/MinIO for production)

### Frontend
- **Framework:** Next.js 14+ with App Router
- **Styling:** Tailwind CSS
- **Audio Recording:** Web Audio API / RecordRTC
- **Audio Visualization:** Wavesurfer.js or similar
- **State Management:** React hooks + Context API

### DevOps (MVP)
- **Local Development:** Docker Compose for backend services
- **GPU:** Run locally if available, or use Modal/RunPod for training
- **Frontend:** Next.js dev server (deploy to Vercel later)

---

## Project Structure

```
voicekeeper/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app entry
│   │   ├── api/
│   │   │   ├── routes/
│   │   │   │   ├── voices.py    # Voice profile endpoints
│   │   │   │   ├── samples.py   # Audio sample upload
│   │   │   │   └── generate.py  # TTS generation
│   │   ├── models/
│   │   │   ├── voice_profile.py # Voice profile data model
│   │   │   └── generation.py    # Generated audio model
│   │   ├── services/
│   │   │   ├── audio_processor.py   # Audio preprocessing
│   │   │   ├── voice_trainer.py     # Model training logic
│   │   │   └── tts_engine.py        # TTS inference
│   │   └── core/
│   │       ├── config.py
│   │       └── database.py
│   ├── tasks/
│   │   └── training_tasks.py    # Celery tasks
│   ├── requirements.txt
│   ├── Dockerfile
│   └── docker-compose.yml
│
├── frontend/
│   ├── app/
│   │   ├── page.tsx             # Home page
│   │   ├── layout.tsx
│   │   ├── record/
│   │   │   └── page.tsx         # Voice sampling interface
│   │   ├── generate/
│   │   │   └── page.tsx         # Text-to-speech interface
│   │   └── voices/
│   │       └── page.tsx         # Voice profile management
│   ├── components/
│   │   ├── AudioRecorder.tsx
│   │   ├── AudioPlayer.tsx
│   │   ├── VoiceCard.tsx
│   │   └── TrainingProgress.tsx
│   ├── lib/
│   │   └── api.ts               # API client
│   ├── package.json
│   └── next.config.js
│
├── models/                      # Trained voice models storage
├── uploads/                     # Audio samples storage
├── generated/                   # Generated audio files
├── README.md
└── .env.example
```

---

## Implementation Plan - Week 1

### Day 1-2: Project Setup & Infrastructure

**Backend Setup:**
```bash
# Initialize backend
mkdir -p voicekeeper/backend
cd voicekeeper/backend
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows

# Create requirements.txt with:
# - fastapi
# - uvicorn[standard]
# - python-multipart
# - TTS (Coqui TTS)
# - torch, torchaudio
# - librosa, soundfile, pydub
# - celery, redis
# - sqlalchemy
# - python-dotenv
```

**Frontend Setup:**
```bash
# Initialize Next.js
npx create-next-app@latest frontend --typescript --tailwind --app
cd frontend
npm install wavesurfer.js recordrtc axios
```

**Docker Setup:**
Create `docker-compose.yml` for Redis and other services

**Tasks for Claude Code:**
- [ ] Create project structure as outlined above
- [ ] Set up FastAPI with basic health check endpoint
- [ ] Set up Next.js with basic home page
- [ ] Configure environment variables (.env.example)
- [ ] Create docker-compose.yml for Redis
- [ ] Write initial README.md

---

### Day 3-5: Voice Sampling & Audio Processing

**Backend Development:**

1. **Audio Upload Endpoint** (`backend/app/api/routes/samples.py`)
   - Accept audio file uploads (WAV, MP3)
   - Validate audio format and quality
   - Store in uploads directory
   - Return sample metadata

2. **Audio Preprocessing** (`backend/app/services/audio_processor.py`)
   - Convert to consistent format (WAV, 22050 Hz, mono)
   - Noise reduction (basic)
   - Normalization
   - Validation (length, quality checks)
   - Split long recordings into sentences

3. **Voice Profile Management** (`backend/app/api/routes/voices.py`)
   - Create voice profile
   - Associate audio samples with profile
   - Track training status
   - CRUD operations

**Frontend Development:**

1. **Audio Recorder Component** (`frontend/components/AudioRecorder.tsx`)
   - Record audio using Web Audio API
   - Visual feedback (waveform, recording indicator)
   - Playback recorded audio
   - Upload to backend

2. **Recording Interface** (`frontend/app/record/page.tsx`)
   - Display script prompts (30-50 sentences)
   - Track recording progress
   - Show recorded samples
   - Re-record capability
   - Submit all samples

**Sample Prompts to Record:**
Create a list of 30-50 phonetically diverse sentences covering:
- Different emotions
- Various sentence structures
- Common phrases
- Numbers, dates, names
- Questions and statements

**Tasks for Claude Code:**
- [ ] Implement audio upload endpoint with validation
- [ ] Build audio preprocessing pipeline
- [ ] Create voice profile database models and CRUD
- [ ] Build AudioRecorder React component
- [ ] Create recording interface with prompt display
- [ ] Implement sample upload from frontend to backend
- [ ] Create sample sentences list for recording

---

### Day 6-7: TTS Engine Integration & Training Pipeline

**Backend Development:**

1. **TTS Engine Setup** (`backend/app/services/tts_engine.py`)
   - Initialize Coqui TTS (XTTS v2)
   - Load base model
   - Create inference function
   - Handle voice conditioning

2. **Voice Training** (`backend/app/services/voice_trainer.py`)
   - Prepare training data from samples
   - Fine-tune XTTS on user voice
   - Save trained model
   - Validation and quality checks

3. **Celery Task** (`backend/tasks/training_tasks.py`)
   - Background training job
   - Progress tracking
   - Error handling
   - Model storage

**API Endpoints:**
- POST `/api/voices/{voice_id}/train` - Start training
- GET `/api/voices/{voice_id}/training-status` - Check progress

**Tasks for Claude Code:**
- [ ] Set up Coqui TTS (XTTS v2)
- [ ] Implement basic inference (test with sample voice)
- [ ] Create training pipeline for voice fine-tuning
- [ ] Set up Celery for background training
- [ ] Implement training status tracking
- [ ] Test end-to-end: upload samples → train → verify model

---

## Implementation Plan - Week 2

### Day 8-10: Text-to-Speech Generation & Frontend

**Backend Development:**

1. **Generation Endpoint** (`backend/app/api/routes/generate.py`)
   - POST `/api/generate` - Generate speech from text
   - Input: text, voice_id, optional parameters
   - Output: audio file URL
   - Streaming support for long text

2. **Audio Management**
   - Store generated audio files
   - Cleanup old files
   - Download endpoint

**Frontend Development:**

1. **Generation Interface** (`frontend/app/generate/page.tsx`)
   - Text input area
   - Voice selector (if multiple profiles)
   - Generate button
   - Audio player with download
   - Generation history

2. **Audio Player Component** (`frontend/components/AudioPlayer.tsx`)
   - Waveform visualization
   - Play/pause controls
   - Download button
   - Share options

3. **Voice Profile Page** (`frontend/app/voices/page.tsx`)
   - List all voice profiles
   - Training status
   - Delete/manage profiles
   - Create new profile

**Tasks for Claude Code:**
- [ ] Implement TTS generation endpoint
- [ ] Create text input and generation UI
- [ ] Build audio player with waveform
- [ ] Implement voice profile management page
- [ ] Add loading states and error handling
- [ ] Style all pages with Tailwind

---

### Day 11-12: Integration, Testing & Polish

**Full Stack Integration:**
- End-to-end testing of entire workflow
- Error handling and user feedback
- Loading states and progress indicators
- Form validation
- Audio quality optimization

**Performance Optimization:**
- Optimize inference speed
- Add caching where appropriate
- Reduce audio file sizes
- Frontend bundle optimization

**User Experience:**
- Onboarding flow
- Help text and tooltips
- Error messages
- Success confirmations
- Responsive design

**Tasks for Claude Code:**
- [ ] Test complete workflow: record → train → generate
- [ ] Add comprehensive error handling
- [ ] Implement loading states everywhere
- [ ] Add user feedback (toasts, alerts)
- [ ] Optimize for mobile/tablet
- [ ] Fix bugs and edge cases
- [ ] Add basic analytics/logging

---

### Day 13-14: Demo Preparation & Documentation

**Documentation:**
1. **README.md**
   - Project overview
   - Setup instructions
   - Usage guide
   - Architecture diagram
   - Tech stack explanation
   - Screenshots

2. **Technical Documentation**
   - API documentation (FastAPI auto-docs)
   - Architecture decisions
   - Model selection rationale
   - Future improvements

**Demo Materials:**
1. **Demo Video Script** (2-3 minutes)
   - Problem statement (30 sec)
   - Solution demonstration (90 sec)
   - Technical highlights (30 sec)
   - Impact and future (30 sec)

2. **Live Demo Preparation**
   - Pre-recorded voice samples
   - Test scenarios
   - Backup plans

**Deployment (Basic):**
- Frontend: Deploy to Vercel
- Backend: Run locally or simple cloud deployment
- Demo-ready environment

**Tasks for Claude Code:**
- [ ] Write comprehensive README
- [ ] Create architecture diagram (mermaid/ASCII)
- [ ] Add code comments and docstrings
- [ ] Generate API documentation
- [ ] Create demo script
- [ ] Prepare test voice samples
- [ ] Basic deployment setup
- [ ] Create presentation slides outline

---

## Key Features - Prioritized

### Must-Have (MVP)
1. ✅ Record/upload 30+ voice samples
2. ✅ Train personalized voice model
3. ✅ Generate speech from typed text
4. ✅ Play generated audio
5. ✅ Download audio files
6. ✅ Simple, clean web interface

### Should-Have (If Time Allows)
7. 🎯 Training progress visualization
8. 🎯 Multiple voice profiles per user
9. 🎯 Batch text generation
10. 🎯 Audio quality settings

### Nice-to-Have (Stretch Goals)
11. 💡 Emotion/tone controls
12. 💡 Voice comparison (before/after)
13. 💡 Mobile PWA
14. 💡 SSML support for advanced control

---

## Technical Considerations

### Voice Model Selection
**Coqui TTS (XTTS v2)** - Recommended
- Pros: Open source, excellent quality, proven voice cloning, active community
- Cons: Requires GPU for training, larger model size
- Fine-tuning: 30-50 samples, ~10-30 min training

**Alternatives:**
- Tortoise TTS: Better quality, slower inference
- Bark: Creative, but less controllable
- StyleTTS2: Fast, but newer/less proven

### Audio Requirements
- Sample count: 30-50 sentences (minimum)
- Duration: 5-10 seconds per sample
- Quality: Clear speech, minimal background noise
- Format: WAV preferred (convert from MP3/M4A)
- Sample rate: 22050 Hz or 24000 Hz

### Performance Targets
- Training time: <30 minutes (with GPU)
- Inference: <5 seconds for 1 sentence
- Audio quality: Natural, recognizable voice
- UI response: <200ms for interactions

---

## Demo Strategy

### Story Arc
1. **The Problem** (30 sec)
   - Show statistics on voice loss conditions
   - Emotional impact of losing one's voice
   - Current solutions are expensive/limited

2. **The Solution** (90 sec)
   - Live demo: Record your voice
   - Show training process
   - Generate speech in your voice
   - Compare with other TTS (Google, Amazon)

3. **Technical Innovation** (30 sec)
   - Voice cloning technology
   - Few-shot learning approach
   - End-to-end system design

4. **Impact & Future** (30 sec)
   - Real-world applications
   - Accessibility benefits
   - Roadmap for improvement

### Test Scenarios
- Demo 1: Your own voice (pre-recorded samples ready)
- Demo 2: Comparison with commercial TTS
- Demo 3: Show training process (video if live takes too long)

---

## Common Pitfalls to Avoid

1. **Over-engineering**: Start simple, add features incrementally
2. **Poor audio quality**: Invest time in preprocessing
3. **Slow inference**: Optimize model loading and caching
4. **Bad UX**: Test with real users, iterate quickly
5. **Scope creep**: Stick to MVP, polish core features
6. **No backup plan**: Pre-record demos in case live fails

---

## Success Metrics

### Technical
- Voice quality score (subjective 1-10)
- Inference time (<5 sec per sentence)
- Training success rate (>90%)
- UI performance (smooth, responsive)

### Demo
- Clear problem/solution narrative
- Working end-to-end demonstration
- Professional presentation
- Handles Q&A confidently

### Portfolio
- Clean, documented code
- Deployed demo (even if basic)
- Compelling README with visuals
- Technical blog post explaining approach

---

## Getting Started with Claude Code

### Initial Prompt for Claude Code:

```
I'm building VoiceKeeper - an AI voice preservation system for my AI boot camp final project.
I have 2 weeks to complete this.

Please read the full project brief in VOICEKEEPER_PROJECT_BRIEF.md and:

1. Create the initial project structure (backend + frontend folders)
2. Set up FastAPI backend with basic endpoints
3. Set up Next.js frontend with basic pages
4. Create docker-compose.yml for Redis
5. Write a detailed README.md
6. Create .env.example with all needed variables

Follow the Day 1-2 tasks from the implementation plan.
Let's start with a solid foundation!
```

### Subsequent Development Prompts:

**Week 1 Focus:**
- "Let's implement the audio upload and preprocessing pipeline (Day 3-5 tasks)"
- "Build the voice recording interface with React (Day 3-5 tasks)"
- "Set up Coqui TTS and create the training pipeline (Day 6-7 tasks)"

**Week 2 Focus:**
- "Implement the text-to-speech generation endpoint and UI (Day 8-10 tasks)"
- "Add comprehensive testing and error handling (Day 11-12 tasks)"
- "Create documentation and demo materials (Day 13-14 tasks)"

---

## Resources & References

### Coqui TTS Documentation
- GitHub: https://github.com/coqui-ai/TTS
- Docs: https://tts.readthedocs.io/
- XTTS-v2 Model: Focus on this for voice cloning

### Inspiration Projects
- Mozilla Common Voice
- VocalID
- Model Talker

### Technical Articles
- Voice cloning with few samples
- Real-time TTS optimization
- Audio preprocessing best practices

---

## Questions to Ask Claude Code

When working with Claude Code, ask:
- "What's the best way to handle [specific technical challenge]?"
- "Can you explain why you chose [specific approach]?"
- "What are the trade-offs between [option A] and [option B]?"
- "How can we optimize [specific component]?"
- "What error handling should we add here?"

---

## Final Notes

This is an ambitious but achievable project. Focus on:
1. **Week 1**: Get the AI working (even if UI is basic)
2. **Week 2**: Polish the experience and demo

The MVP is: Record voice → Train model → Generate speech. Everything else is bonus.

Good luck! This will be an impressive portfolio piece. 🚀
