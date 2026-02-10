import logging
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.models.generation import GeneratedAudio
from app.models.voice_profile import AudioSample, TrainingStatus, VoiceProfile
from app.services.tts_engine import generate_speech as tts_generate

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/generate", tags=["generate"])


class GenerateRequest(BaseModel):
    voice_id: int
    text: str


class GenerateResponse(BaseModel):
    id: int
    voice_id: int
    text: str
    audio_url: str
    duration_seconds: float | None


@router.post("/", response_model=GenerateResponse)
def generate_speech(data: GenerateRequest, db: Session = Depends(get_db)):
    profile = (
        db.query(VoiceProfile).filter(VoiceProfile.id == data.voice_id).first()
    )
    if not profile:
        raise HTTPException(status_code=404, detail="Voice profile not found")

    if profile.training_status != TrainingStatus.COMPLETED:
        raise HTTPException(
            status_code=400,
            detail=f"Voice model not ready. Current status: {profile.training_status.value}",
        )

    if not data.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")

    # Get reference audio paths from the voice profile's samples
    samples = (
        db.query(AudioSample)
        .filter(AudioSample.voice_profile_id == data.voice_id)
        .all()
    )
    speaker_wav_paths = [
        s.file_path for s in samples
        if Path(s.file_path).exists() and Path(s.file_path).suffix == ".wav"
    ]

    if not speaker_wav_paths:
        raise HTTPException(
            status_code=400,
            detail="No valid audio samples found for this voice profile",
        )

    # Use up to 5 reference samples for best quality without being too slow
    speaker_wav_paths = speaker_wav_paths[:5]

    try:
        output_path, duration = tts_generate(
            text=data.text.strip(),
            speaker_wav_paths=speaker_wav_paths,
        )
    except Exception as e:
        logger.error("TTS generation failed: %s", e)
        raise HTTPException(status_code=500, detail="Speech generation failed")

    # Build the URL for the static file
    audio_url = f"/static/generated/{output_path.name}"

    # Save to database
    record = GeneratedAudio(
        voice_profile_id=data.voice_id,
        text=data.text.strip(),
        filename=output_path.name,
        file_path=str(output_path),
        duration_seconds=duration,
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    return GenerateResponse(
        id=record.id,
        voice_id=data.voice_id,
        text=data.text.strip(),
        audio_url=audio_url,
        duration_seconds=duration,
    )
