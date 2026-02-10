# VoiceKeeper

**AI Voice Preservation System** - Record your voice, train a personalized AI model, and generate speech that sounds like you.

Built for people facing voice loss (ALS, cancer, vocal cord damage) or anyone wanting to preserve their voice as a digital keepsake.

## How It Works

1. **Record** - Read 30 short sentences into your microphone to capture your unique voice
2. **Train** - The AI validates your samples and prepares a voice profile using XTTS v2 voice cloning
3. **Generate** - Type any text and hear it spoken in your own voice, then download the audio

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI (Python), SQLite, SQLAlchemy 2.0 |
| AI/ML | Coqui TTS (XTTS v2), PyTorch, librosa |
| Frontend | Next.js 16, TypeScript, Tailwind CSS |
| Audio | Web Audio API, wavesurfer.js, soundfile |

## Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- ~10 GB free disk space (for TTS model download)
- GPU optional but recommended for faster generation

### Option 1: Launcher Scripts (Windows)

```
start-all.bat
```

This opens two terminal windows - one for the backend (port 8000) and one for the frontend (port 3000).

### Option 2: Manual Setup

**Backend:**

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**Frontend:**

```bash
cd frontend
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
voicekeeper/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI entry point
│   │   ├── api/routes/
│   │   │   ├── voices.py            # Voice profile CRUD + training
│   │   │   ├── samples.py           # Audio sample upload + management
│   │   │   └── generate.py          # Text-to-speech generation
│   │   ├── models/
│   │   │   ├── voice_profile.py     # VoiceProfile + AudioSample models
│   │   │   └── generation.py        # GeneratedAudio model
│   │   ├── services/
│   │   │   ├── audio_processor.py   # Audio validation + preprocessing
│   │   │   ├── voice_trainer.py     # Sample validation + profile prep
│   │   │   └── tts_engine.py        # XTTS v2 voice cloning engine
│   │   └── core/
│   │       ├── config.py            # App settings (pydantic-settings)
│   │       └── database.py          # SQLAlchemy setup
│   ├── tasks/training_tasks.py      # Celery tasks (future async)
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx             # Home page
│   │   │   ├── voices/page.tsx      # Voice profile management
│   │   │   ├── record/page.tsx      # Recording interface
│   │   │   └── generate/page.tsx    # Text-to-speech interface
│   │   ├── components/
│   │   │   ├── AudioRecorder.tsx     # Browser recording with level meter
│   │   │   ├── AudioPlayer.tsx       # Waveform player (wavesurfer.js)
│   │   │   ├── VoiceCard.tsx         # Voice profile card
│   │   │   ├── TrainingProgress.tsx  # Training status display
│   │   │   └── NavLinks.tsx          # Active navigation links
│   │   └── lib/api.ts               # Axios API client
│   └── package.json
├── uploads/                          # Recorded audio samples
├── generated/                        # Generated speech files
├── models/                           # Trained model data
├── start-all.bat                     # Launch both servers
├── start-backend.bat                 # Launch backend only
└── start-frontend.bat                # Launch frontend only
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/voices/` | Create voice profile |
| GET | `/api/voices/` | List all profiles |
| GET | `/api/voices/{id}` | Get profile details |
| DELETE | `/api/voices/{id}` | Delete profile |
| POST | `/api/voices/{id}/train` | Train voice model |
| GET | `/api/voices/{id}/training-status` | Check training status |
| POST | `/api/samples/{voice_id}` | Upload audio sample |
| GET | `/api/samples/{voice_id}` | List samples |
| DELETE | `/api/samples/{voice_id}/{sample_id}` | Delete sample |
| POST | `/api/generate/` | Generate speech from text |

Interactive API docs available at [http://localhost:8000/docs](http://localhost:8000/docs).

## Architecture

```
┌─────────────────────────────────────────┐
│           Next.js Frontend              │
│  ┌──────┐  ┌───────┐  ┌──────────────┐ │
│  │Record│  │Voices │  │  Generate    │ │
│  │ Page │  │ Page  │  │   Page       │ │
│  └──┬───┘  └───┬───┘  └──────┬───────┘ │
│     │          │              │          │
│  ┌──┴──────────┴──────────────┴───┐     │
│  │       API Client (Axios)       │     │
│  └────────────┬───────────────────┘     │
└───────────────┼─────────────────────────┘
                │ HTTP (port 3000 → 8000)
┌───────────────┼─────────────────────────┐
│  ┌────────────┴───────────────────┐     │
│  │      FastAPI Backend           │     │
│  └────────────┬───────────────────┘     │
│               │                         │
│  ┌────────────┼───────────────────┐     │
│  │   Routes   │   Services        │     │
│  │            │                   │     │
│  │ voices ────┤── voice_trainer   │     │
│  │ samples ───┤── audio_processor │     │
│  │ generate ──┘── tts_engine      │     │
│  └────────────────────────────────┘     │
│               │                         │
│  ┌────────────┴───────────────────┐     │
│  │  SQLite DB    File Storage     │     │
│  │  (profiles,   (uploads/,       │     │
│  │   samples,     generated/)     │     │
│  │   generated)                   │     │
│  └────────────────────────────────┘     │
│                                         │
│  ┌────────────────────────────────┐     │
│  │   Coqui TTS (XTTS v2)         │     │
│  │   Voice cloning at inference   │     │
│  └────────────────────────────────┘     │
└─────────────────────────────────────────┘
```

## Audio Pipeline

1. **Browser recording** - WebM Opus via MediaRecorder API
2. **Upload** - POST to `/api/samples/{voice_id}` with multipart form
3. **Preprocessing** - Convert to mono WAV, resample to 22050 Hz, trim silence, peak normalize to -1 dB
4. **Validation** - Check duration (1-30s), volume level, clipping
5. **Storage** - Raw file + processed WAV saved to `uploads/{voice_id}/processed/`
6. **Voice cloning** - XTTS v2 uses up to 5 reference WAVs at inference time (no fine-tuning needed)

## Demo Script (3 minutes)

### 1. The Problem (30s)
- Thousands of people lose their voice every year to ALS, cancer, and other conditions
- Existing solutions are expensive and inaccessible
- VoiceKeeper makes voice preservation simple and free

### 2. Live Demo (90s)
- Show the home page and explain the 3-step process
- Go to Voices page - show existing trained profiles
- Go to Generate page - select a voice, type text, generate speech
- Play the generated audio - it sounds like the original speaker
- Download the audio file

### 3. Technical Highlights (30s)
- Uses XTTS v2 for zero-shot voice cloning (no GPU training needed)
- Audio preprocessing pipeline ensures consistent quality
- Full-stack web app with real-time recording and waveform visualization

### 4. Future Vision (30s)
- Mobile PWA for recording on the go
- Emotion and tone controls
- Cloud deployment for accessibility
- Multi-language support (XTTS v2 supports 17 languages)

## Development Notes

- **Platform:** Windows (paths use backslashes, venv activation via `Scripts\activate`)
- **Audio format:** WAV at 22050 Hz mono for training; accepts WAV/MP3/M4A/WebM uploads
- **No GPU required:** XTTS v2 works on CPU (slower but functional). GPU speeds up generation significantly
- **First generation is slow:** The XTTS v2 model (~1.8 GB) downloads on first use

## License

MIT
