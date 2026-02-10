import logging

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.voice_profile import TrainingStatus, VoiceProfile
from app.services.voice_trainer import TrainingError, prepare_voice_profile

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/voices", tags=["voices"])


class VoiceProfileCreate(BaseModel):
    name: str
    description: str | None = None


class VoiceProfileResponse(BaseModel):
    id: int
    name: str
    description: str | None
    training_status: TrainingStatus
    sample_count: int
    created_at: str

    model_config = {"from_attributes": True}


@router.post("/", response_model=VoiceProfileResponse, status_code=201)
def create_voice_profile(data: VoiceProfileCreate, db: Session = Depends(get_db)):
    profile = VoiceProfile(name=data.name, description=data.description)
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return VoiceProfileResponse(
        id=profile.id,
        name=profile.name,
        description=profile.description,
        training_status=profile.training_status,
        sample_count=0,
        created_at=profile.created_at.isoformat(),
    )


@router.get("/", response_model=list[VoiceProfileResponse])
def list_voice_profiles(db: Session = Depends(get_db)):
    profiles = db.query(VoiceProfile).order_by(VoiceProfile.created_at.desc()).all()
    return [
        VoiceProfileResponse(
            id=p.id,
            name=p.name,
            description=p.description,
            training_status=p.training_status,
            sample_count=len(p.samples),
            created_at=p.created_at.isoformat(),
        )
        for p in profiles
    ]


@router.get("/{voice_id}", response_model=VoiceProfileResponse)
def get_voice_profile(voice_id: int, db: Session = Depends(get_db)):
    profile = db.query(VoiceProfile).filter(VoiceProfile.id == voice_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Voice profile not found")
    return VoiceProfileResponse(
        id=profile.id,
        name=profile.name,
        description=profile.description,
        training_status=profile.training_status,
        sample_count=len(profile.samples),
        created_at=profile.created_at.isoformat(),
    )


@router.delete("/{voice_id}", status_code=204)
def delete_voice_profile(voice_id: int, db: Session = Depends(get_db)):
    profile = db.query(VoiceProfile).filter(VoiceProfile.id == voice_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Voice profile not found")
    db.delete(profile)
    db.commit()


@router.post("/{voice_id}/train")
def train_voice(voice_id: int, db: Session = Depends(get_db)):
    profile = db.query(VoiceProfile).filter(VoiceProfile.id == voice_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Voice profile not found")

    if profile.training_status == TrainingStatus.COMPLETED:
        return {"voice_id": profile.id, "status": "already_completed"}

    try:
        prepare_voice_profile(voice_id, db)
        return {"voice_id": voice_id, "status": "completed"}
    except TrainingError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/{voice_id}/training-status")
def get_training_status(voice_id: int, db: Session = Depends(get_db)):
    profile = db.query(VoiceProfile).filter(VoiceProfile.id == voice_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Voice profile not found")
    return {
        "voice_id": profile.id,
        "status": profile.training_status,
        "model_path": profile.model_path,
    }
