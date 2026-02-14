import json
import re
import logging
from google import genai
from google.genai import types
from app.config import settings

logger = logging.getLogger(__name__)


def _repair_json(text: str) -> str:
    text = text.strip()
    if text.startswith("```"):
        lines = text.split("\n")
        text = "\n".join(lines[1:])
        if text.endswith("```"):
            text = text[:-3].strip()
    text = re.sub(r",\s*([}\]])", r"\1", text)
    return text


def _parse_json_response(text: str) -> dict:
    cleaned = _repair_json(text)
    for raw in (cleaned,):
        try:
            return json.loads(raw)
        except json.JSONDecodeError:
            pass
    start = cleaned.find("{")
    end = cleaned.rfind("}") + 1
    if start != -1 and end > start:
        try:
            return json.loads(_repair_json(cleaned[start:end]))
        except json.JSONDecodeError:
            pass
    raise ValueError(f"Could not parse JSON from response: {cleaned[:200]}")


class GeminiService:
    def __init__(self):
        self.configured = False
        self._client = None
        self._aio = None
        if settings.GEMINI_API_KEY:
            try:
                self._client = genai.Client(api_key=settings.GEMINI_API_KEY)
                self._aio = self._client.aio
                self.configured = True
                logger.info("Gemini service initialized with model: %s", settings.GEMINI_MODEL)
            except Exception as e:
                logger.warning("Gemini client init failed: %s", e)
        else:
            logger.warning("Gemini API key not set — service disabled")

    async def generate(self, prompt: str, temperature: float = 0.3) -> dict:
        if not self.configured:
            raise RuntimeError("Gemini not configured")
        config = types.GenerateContentConfig(
            temperature=temperature,
            max_output_tokens=8192,
            response_mime_type="application/json",
        )
        response = await self._aio.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=config,
        )
        text = (response.text or "").strip()
        return _parse_json_response(text)

    async def generate_text(self, prompt: str, temperature: float = 0.3) -> str:
        if not self.configured:
            raise RuntimeError("Gemini not configured")
        config = types.GenerateContentConfig(
            temperature=temperature,
            max_output_tokens=4096,
        )
        response = await self._aio.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=config,
        )
        return (response.text or "").strip()

    async def analyze_image(self, image_bytes: bytes, prompt: str, mime_type: str = "image/png") -> str:
        if not self.configured:
            raise RuntimeError("Gemini not configured")
        config = types.GenerateContentConfig(
            temperature=0.1,
            max_output_tokens=8192,
        )
        response = await self._aio.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=[
                prompt,
                types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
            ],
            config=config,
        )
        return (response.text or "").strip()

    async def transcribe_audio(self, audio_bytes: bytes, mime_type: str = "audio/webm") -> str:
        if not self.configured:
            raise RuntimeError("Gemini not configured")
        prompt = (
            "Transcribe the following audio. Return ONLY the transcribed text, nothing else. "
            "If the audio is in Hindi, Tamil, Telugu, Kannada, or any other Indian language, "
            "transcribe it in its original script."
        )
        config = types.GenerateContentConfig(
            temperature=0.1,
            max_output_tokens=1024,
        )
        response = await self._aio.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=[
                prompt,
                types.Part.from_bytes(data=audio_bytes, mime_type=mime_type),
            ],
            config=config,
        )
        return (response.text or "").strip()


gemini_service = GeminiService()
