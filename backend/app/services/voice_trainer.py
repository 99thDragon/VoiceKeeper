import logging
from pathlib import Path

from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.voice_profile import AudioSample, TrainingStatus, VoiceProfile

logger = logging.getLogger(__name__)

MIN_SAMPLES_FOR_TRAINING = 3  # Minimum samples needed (lower for MVP/testing)


class TrainingError(Exception):
    pass


def validate_training_data(voice_id: int, db: Session) -> list[str]:
    """
    Validate that a voice profile has enough quality samples for voice cloning.
    Returns list of processed WAV file paths.
    """
    profile = db.query(VoiceProfile).filter(VoiceProfile.id == voice_id).first()
    if not profile:
        raise TrainingError("Voice profile not found")

    samples = (
        db.query(AudioSample)
        .filter(AudioSample.voice_profile_id == voice_id)
        .all()
    )

    if len(samples) < MIN_SAMPLES_FOR_TRAINING:
        raise TrainingError(
            f"Need at least {MIN_SAMPLES_FOR_TRAINING} samples, "
            f"but only have {len(samples)}. Record more samples first."
        )

    # Collect valid processed WAV paths
    wav_paths = []
    for sample in samples:
        path = Path(sample.file_path)
        if path.exists() and path.suffix == ".wav":
            wav_paths.append(str(path))
        else:
            logger.warning("Sample file missing or not WAV: %s", sample.file_path)

    if len(wav_paths) < MIN_SAMPLES_FOR_TRAINING:
        raise TrainingError(
            f"Only {len(wav_paths)} valid WAV files found. "
            f"Need at least {MIN_SAMPLES_FOR_TRAINING}."
        )

    logger.info(
        "Validated %d samples for voice profile %d (%s)",
        len(wav_paths),
        voice_id,
        profile.name,
    )

    return wav_paths


def prepare_voice_profile(voice_id: int, db: Session) -> None:
    """
    Prepare a voice profile for TTS generation.

    For XTTS v2, voice cloning works with reference audio at inference time,
    so "training" is really validation + marking the profile as ready.
    The reference WAV paths are stored via the samples and used at generation time.
    """
    profile = db.query(VoiceProfile).filter(VoiceProfile.id == voice_id).first()
    if not profile:
        raise TrainingError("Voice profile not found")

    # Update status to processing
    profile.training_status = TrainingStatus.PROCESSING
    db.commit()

    try:
        # Validate all samples
        wav_paths = validate_training_data(voice_id, db)

        # For XTTS v2, we use reference audio directly at inference time.
        # No fine-tuning needed for MVP - the model clones voice from samples.
        # Mark the model_path as the upload directory containing processed samples.
        processed_dir = str(settings.UPLOAD_DIR / str(voice_id) / "processed")
        profile.model_path = processed_dir
        profile.training_status = TrainingStatus.COMPLETED
        db.commit()

        logger.info(
            "Voice profile %d (%s) ready with %d reference samples",
            voice_id,
            profile.name,
            len(wav_paths),
        )

    except TrainingError:
        profile.training_status = TrainingStatus.FAILED
        db.commit()
        raise
    except Exception as e:
        profile.training_status = TrainingStatus.FAILED
        db.commit()
        logger.error("Training failed for voice %d: %s", voice_id, e)
        raise TrainingError(f"Training failed: {e}")
