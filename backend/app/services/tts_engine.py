import logging
import uuid
from pathlib import Path

import soundfile as sf

from app.core.config import settings

logger = logging.getLogger(__name__)

# Global TTS model instance (loaded once, reused)
_tts_model = None
_patched = False


def _patch_torchaudio():
    """
    Patch torchaudio.load to fallback to soundfile on Windows.

    PyTorch 2.10 + torchaudio 2.10 defaults to torchcodec for audio loading,
    but torchcodec requires FFmpeg DLLs in specific locations which breaks on
    Windows. We monkey-patch torchaudio.load to use pysoundfile instead.
    """
    global _patched
    if _patched:
        return

    try:
        import torch
        import torchaudio

        _original_load = torchaudio.load

        def _soundfile_load(filepath, *args, **kwargs):
            try:
                return _original_load(filepath, *args, **kwargs)
            except (RuntimeError, OSError):
                data, sample_rate = sf.read(str(filepath), dtype="float32")
                waveform = torch.from_numpy(data)
                if waveform.ndim == 1:
                    waveform = waveform.unsqueeze(0)
                else:
                    waveform = waveform.T
                return waveform, sample_rate

        torchaudio.load = _soundfile_load
        logger.info("Patched torchaudio.load to fallback to soundfile on Windows")
    except ImportError:
        logger.warning("torchaudio not available, skipping patch")

    _patched = True


def get_device() -> str:
    """Get the best available device."""
    import torch

    if torch.cuda.is_available():
        return "cuda"
    return "cpu"


def load_model():
    """Load the XTTS v2 model. Called once on first use."""
    global _tts_model

    if _tts_model is not None:
        return _tts_model

    _patch_torchaudio()

    logger.info("Loading TTS model: %s", settings.TTS_MODEL_NAME)
    logger.info("Using device: %s", get_device())

    from TTS.api import TTS

    _tts_model = TTS(model_name=settings.TTS_MODEL_NAME).to(get_device())

    logger.info("TTS model loaded successfully")
    return _tts_model


def generate_speech(
    text: str,
    speaker_wav_paths: list[str],
    language: str = "en",
) -> tuple[Path, float]:
    """
    Generate speech from text using XTTS v2 voice cloning.

    Args:
        text: The text to speak.
        speaker_wav_paths: Paths to reference audio files for voice cloning.
        language: Language code (default "en").

    Returns:
        Tuple of (output_file_path, duration_seconds).
    """
    model = load_model()

    # Create output path
    output_dir = settings.GENERATED_DIR
    output_dir.mkdir(parents=True, exist_ok=True)
    output_filename = f"{uuid.uuid4().hex}.wav"
    output_path = output_dir / output_filename

    logger.info(
        "Generating speech: %d chars, %d reference files",
        len(text),
        len(speaker_wav_paths),
    )

    # XTTS v2 can use multiple reference wavs for better voice cloning
    model.tts_to_file(
        text=text,
        file_path=str(output_path),
        speaker_wav=speaker_wav_paths,
        language=language,
    )

    # Get duration of generated audio
    data, sr = sf.read(str(output_path))
    duration = len(data) / sr

    logger.info("Generated audio: %.1fs, saved to %s", duration, output_path.name)

    return output_path, round(duration, 2)
