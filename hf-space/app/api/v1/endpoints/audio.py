"""Audio recording / upload endpoint"""

from fastapi import APIRouter, UploadFile, File, HTTPException, WebSocket
from fastapi.responses import JSONResponse
import tempfile, os, time
from loguru import logger
from app.services.audio_processor import AudioProcessor

router = APIRouter()
processor = AudioProcessor()


@router.post("/upload")
async def upload_audio(file: UploadFile = File(...)):
    """Upload audio and return extracted waveform stats."""
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in {".wav", ".mp3", ".ogg", ".flac", ".m4a"}:
        raise HTTPException(400, "Unsupported audio format")
    try:
        with tempfile.NamedTemporaryFile(suffix=ext, delete=False) as tmp:
            tmp.write(await file.read())
            tmp_path = tmp.name
        audio = processor.load_and_preprocess(tmp_path)
        return {
            "duration": audio["duration"],
            "sample_rate": audio["sr"],
            "filename": file.filename,
            "status": "processed",
        }
    finally:
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)


@router.websocket("/stream")
async def audio_stream(websocket: WebSocket):
    """
    WebSocket endpoint for real-time audio streaming.
    Client sends raw PCM bytes, server returns live prediction.
    """
    await websocket.accept()
    logger.info("🎙️ WebSocket audio stream opened")
    try:
        while True:
            data = await websocket.receive_bytes()
            # TODO: buffer PCM chunks, run VAD, trigger inference
            await websocket.send_json({"status": "received", "bytes": len(data)})
    except Exception as e:
        logger.info(f"WebSocket closed: {e}")
    finally:
        await websocket.close()
