import logging
import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, Form, HTTPException, UploadFile
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.models.voice_profile import AudioSample, VoiceProfile
from app.services.audio_processor import AudioProcessingError, process_uploaded_sample

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/samples", tags=["samples"])


class AudioSampleResponse(BaseModel):
    id: int
    voice_profile_id: int
    original_filename: str
    duration_seconds: float | None
    transcript: str | None
    audio_url: str | None
    created_at: str

    model_config = {"from_attributes": True}


def _build_audio_url(file_path: str) -> str | None:
    """Convert an absolute file path to a static URL for playback."""
    try:
        fp = Path(file_path)
        rel = fp.relative_to(settings.UPLOAD_DIR)
        # Use forward slashes for URL even on Windows
        return f"/static/uploads/{rel.as_posix()}"
    except (ValueError, TypeError):
        return None


@router.post("/{voice_id}", response_model=AudioSampleResponse, status_code=201)
async def upload_sample(
    voice_id: int,
    file: UploadFile,
    transcript: str | None = Form(None),
    db: Session = Depends(get_db),
):
    profile = db.query(VoiceProfile).filter(VoiceProfile.id == voice_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Voice profile not found")

    if not file.filename:
        raise HTTPException(status_code=400, detail="No filename provided")

    ext = Path(file.filename).suffix.lower()
    if ext not in settings.ALLOWED_AUDIO_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported format '{ext}'. Allowed: {settings.ALLOWED_AUDIO_EXTENSIONS}",
        )

    content = await file.read()
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(
            status_code=400,
            detail=f"File too large. Max size: {settings.MAX_UPLOAD_SIZE_MB}MB",
        )

    # Save file
    unique_name = f"{uuid.uuid4().hex}{ext}"
    voice_upload_dir = settings.UPLOAD_DIR / str(voice_id)
    voice_upload_dir.mkdir(parents=True, exist_ok=True)
    file_path = voice_upload_dir / unique_name

    with open(file_path, "wb") as f:
        f.write(content)

    # Preprocess the audio (validate, convert to WAV, normalize, trim silence)
    try:
        processed_path, audio_info = process_uploaded_sample(
            file_path, voice_id, uuid.uuid4().hex
        )
    except AudioProcessingError as e:
        # Clean up raw file on validation failure
        file_path.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        file_path.unlink(missing_ok=True)
        logger.error("Audio processing failed: %s", e)
        raise HTTPException(status_code=500, detail="Audio processing failed")

    sample = AudioSample(
        voice_profile_id=voice_id,
        filename=processed_path.name,
        original_filename=file.filename,
        file_path=str(processed_path),
        duration_seconds=audio_info.duration_seconds,
        transcript=transcript,
    )
    db.add(sample)
    db.commit()
    db.refresh(sample)

    return AudioSampleResponse(
        id=sample.id,
        voice_profile_id=sample.voice_profile_id,
        original_filename=sample.original_filename,
        duration_seconds=sample.duration_seconds,
        transcript=sample.transcript,
        audio_url=_build_audio_url(sample.file_path),
        created_at=sample.created_at.isoformat(),
    )


@router.get("/{voice_id}", response_model=list[AudioSampleResponse])
def list_samples(voice_id: int, db: Session = Depends(get_db)):
    profile = db.query(VoiceProfile).filter(VoiceProfile.id == voice_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Voice profile not found")

    return [
        AudioSampleResponse(
            id=s.id,
            voice_profile_id=s.voice_profile_id,
            original_filename=s.original_filename,
            duration_seconds=s.duration_seconds,
            transcript=s.transcript,
            audio_url=_build_audio_url(s.file_path),
            created_at=s.created_at.isoformat(),
        )
        for s in profile.samples
    ]


@router.delete("/{voice_id}/{sample_id}", status_code=204)
def delete_sample(voice_id: int, sample_id: int, db: Session = Depends(get_db)):
    sample = (
        db.query(AudioSample)
        .filter(AudioSample.id == sample_id, AudioSample.voice_profile_id == voice_id)
        .first()
    )
    if not sample:
        raise HTTPException(status_code=404, detail="Sample not found")

    # Remove file from disk
    file_path = Path(sample.file_path)
    if file_path.exists():
        file_path.unlink()

    db.delete(sample)
    db.commit()
