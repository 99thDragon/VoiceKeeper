import logging
from dataclasses import dataclass
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf

from app.core.config import settings

logger = logging.getLogger(__name__)


@dataclass
class AudioInfo:
    duration_seconds: float
    sample_rate: int
    channels: int
    rms_db: float
    clipping: bool


class AudioProcessingError(Exception):
    pass


def get_audio_info(file_path: Path) -> AudioInfo:
    """Get metadata about an audio file without full processing."""
    y, sr = librosa.load(str(file_path), sr=None, mono=False)
    if y.ndim == 1:
        channels = 1
    else:
        channels = y.shape[0]
        y = librosa.to_mono(y)

    duration = librosa.get_duration(y=y, sr=sr)
    rms = np.sqrt(np.mean(y**2))
    rms_db = 20 * np.log10(rms + 1e-10)
    clipping = bool(np.any(np.abs(y) > 0.99))

    return AudioInfo(
        duration_seconds=round(duration, 2),
        sample_rate=sr,
        channels=channels,
        rms_db=round(float(rms_db), 1),
        clipping=clipping,
    )


def validate_audio(file_path: Path) -> AudioInfo:
    """Validate that an audio file meets quality requirements."""
    try:
        info = get_audio_info(file_path)
    except Exception as e:
        raise AudioProcessingError(f"Cannot read audio file: {e}")

    if info.duration_seconds < 1.0:
        raise AudioProcessingError(
            f"Audio too short ({info.duration_seconds}s). Minimum is 1 second."
        )

    if info.duration_seconds > 30.0:
        raise AudioProcessingError(
            f"Audio too long ({info.duration_seconds}s). Maximum is 30 seconds."
        )

    if info.rms_db < -40:
        logger.warning("Audio may be too quiet (%.1f dB RMS)", info.rms_db)

    if info.clipping:
        logger.warning("Audio may have clipping")

    return info


def preprocess_audio(input_path: Path, output_path: Path) -> AudioInfo:
    """
    Convert and normalize an audio file for TTS training.

    Steps:
    1. Load audio at any sample rate
    2. Convert to mono
    3. Resample to target sample rate (22050 Hz)
    4. Normalize volume (peak normalization)
    5. Trim silence from start/end
    6. Save as 16-bit WAV
    """
    target_sr = settings.SAMPLE_RATE

    # Load audio (librosa handles MP3, M4A, OGG, FLAC, WAV)
    y, sr = librosa.load(str(input_path), sr=target_sr, mono=True)

    # Trim leading/trailing silence
    y_trimmed, _ = librosa.effects.trim(y, top_db=25)

    # Peak normalize to -1 dB headroom
    peak = np.max(np.abs(y_trimmed))
    if peak > 0:
        target_peak = 10 ** (-1.0 / 20)  # -1 dB
        y_trimmed = y_trimmed * (target_peak / peak)

    # Ensure output directory exists
    output_path.parent.mkdir(parents=True, exist_ok=True)

    # Save as 16-bit WAV
    sf.write(str(output_path), y_trimmed, target_sr, subtype="PCM_16")

    # Return info about the processed file
    duration = librosa.get_duration(y=y_trimmed, sr=target_sr)
    rms = np.sqrt(np.mean(y_trimmed**2))
    rms_db = 20 * np.log10(rms + 1e-10)

    return AudioInfo(
        duration_seconds=round(duration, 2),
        sample_rate=target_sr,
        channels=1,
        rms_db=round(float(rms_db), 1),
        clipping=False,
    )


def process_uploaded_sample(
    raw_path: Path, voice_id: int, filename_stem: str
) -> tuple[Path, AudioInfo]:
    """
    Full pipeline: validate raw upload, preprocess, return processed path + info.
    """
    # Validate the raw file first
    validate_audio(raw_path)

    # Create processed output path
    processed_dir = settings.UPLOAD_DIR / str(voice_id) / "processed"
    processed_path = processed_dir / f"{filename_stem}.wav"

    # Preprocess
    info = preprocess_audio(raw_path, processed_path)

    logger.info(
        "Processed sample: %s -> %s (%.1fs, %d Hz)",
        raw_path.name,
        processed_path.name,
        info.duration_seconds,
        info.sample_rate,
    )

    return processed_path, info
