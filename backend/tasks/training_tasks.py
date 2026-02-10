# Celery training tasks
# For MVP, training runs synchronously via the API endpoint since XTTS v2
# uses reference audio at inference time (no GPU fine-tuning needed).
#
# This file is kept as the future home for background Celery tasks
# if we add actual fine-tuning later.
#
# To use Celery later:
#   1. Start Redis: docker compose up -d redis
#   2. Start worker: celery -A tasks.training_tasks worker --loglevel=info
#   3. Change the /train endpoint to dispatch a Celery task instead of
#      calling prepare_voice_profile() directly.
