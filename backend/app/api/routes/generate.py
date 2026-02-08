from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.voice_profile import TrainingStatus, VoiceProfile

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
async def generate_speech(data: GenerateRequest, db: Session = Depends(get_db)):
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

    # TODO: Integrate with TTS engine in Day 6-7
    raise HTTPException(
        status_code=501,
        detail="TTS generation not yet implemented. Coming in Day 8-10.",
    )
