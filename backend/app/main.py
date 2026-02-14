"""
Vakilix++ — FastAPI Application
All API routes for the Multilingual Contract Intelligence Engine.
"""

import json
import logging
from pathlib import Path

from fastapi import FastAPI, UploadFile, File, Form, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response

from app.config import settings
from app.database import init_db, create_session, save_analysis, get_session, save_chat_message, get_chat_history, save_negotiation
from app.models import (
    AnalysisResponse, NegotiateRequest, NegotiationResponse,
    VoiceQAResponse, ComparisonResponse, TranslateRequest, HealthResponse,
)
from app.services.document_processor import process_document
from app.services.analysis_engine import analyze_document
from app.services.negotiation_engine import negotiate_clause
from app.services.translation_service import translate_analysis
from app.services.gemini_service import gemini_service
from app.prompts.qa import VOICE_QA_PROMPT, TEXT_QA_PROMPT
from app.prompts.comparison import COMPARISON_PROMPT, STANDARD_TEMPLATES
from app.services.swarm_orchestrator import get_swarm_orchestrator
from app.swarm_models import (
    JobOffer,
    AnalysisResult as SwarmAnalysisResult,
    ContractScanRequest,
    ContractScanResult,
    NegotiationStrategyRequest,
    NegotiationStrategyResult,
    RecommendationRequest,
    RecommendationResult,
    VoiceRespondRequest,
    VoiceRespondResponse,
    TranslateTextRequest,
    TranslateTextResponse,
    TTSRequest,
)

# ─── Logging Setup ────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

# ─── FastAPI App ──────────────────────────────────────────────────────────────
app = FastAPI(
    title="Vakilix++ API",
    description="Multilingual Contract Intelligence Engine",
    version="1.0.0",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS + ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize DB on startup
@app.on_event("startup")
async def startup():
    init_db()
    logger.info("Vakilix++ API started")
    logger.info("Gemini configured: %s", gemini_service.configured)


# ─── Health Check ─────────────────────────────────────────────────────────────

@app.get("/api/health", response_model=HealthResponse)
async def health_check():
    """Check API and AI service status."""
    return HealthResponse(
        status="ok",
        gemini_configured=gemini_service.configured,
        version="1.0.0",
    )


# ─── Document Analysis ───────────────────────────────────────────────────────

@app.post("/api/analyze")
async def analyze_contract(
    file: UploadFile = File(...),
    language: str = Form("en"),
    doc_type: str = Form("auto"),
):
    """
    Upload and analyze a contract document.
    Accepts PDF, PNG, JPG, JPEG files up to 10MB.
    """
    # Validate file extension
    ext = Path(file.filename).suffix.lower()
    if ext not in settings.ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type: {ext}. Allowed: {', '.join(settings.ALLOWED_EXTENSIONS)}",
        )

    # Read file
    file_bytes = await file.read()
    if len(file_bytes) > settings.MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=400,
            detail=f"File too large. Maximum size: {settings.MAX_FILE_SIZE_MB}MB",
        )

    # Create session
    session_id = create_session(file.filename, language)
    logger.info("Created session %s for file: %s", session_id, file.filename)

    try:
        # Step 1: Extract text
        document_text = await process_document(file_bytes, file.filename)
        logger.info("Extracted %d chars from document", len(document_text))

        # Step 2: Analyze
        analysis = await analyze_document(document_text, language, doc_type)
        analysis["session_id"] = session_id
        analysis["language"] = language

        # Step 3: Save to database
        save_analysis(session_id, analysis)

        return JSONResponse(content=analysis)

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error("Analysis failed for session %s: %s", session_id, e)
        raise HTTPException(
            status_code=500,
            detail="Unable to process document. Please try again.",
        )


# ─── Multi-Agent Negotiation ─────────────────────────────────────────────────

@app.post("/api/negotiate")
async def negotiate(request: NegotiateRequest):
    """
    Run multi-agent negotiation simulation on a specific clause.
    """
    # Get session data
    session = get_session(request.session_id)
    if not session or not session.get("analysis"):
        raise HTTPException(status_code=404, detail="Session not found. Please analyze a document first.")

    analysis = session["analysis"]

    # Find the clause
    clause = None
    for c in analysis.get("clauses", []):
        if c["id"] == request.clause_id:
            clause = c
            break

    if not clause:
        raise HTTPException(status_code=404, detail=f"Clause {request.clause_id} not found.")

    try:
        language = request.language or session.get("language", "en")

        result = await negotiate_clause(
            clause_text=clause.get("original_text", ""),
            risk_level=clause.get("risk_level", "attention"),
            benefits_whom=clause.get("benefits_whom", "neutral"),
            why_risky=clause.get("why_risky", ""),
            doc_type=analysis.get("document_type", "other"),
            language=language,
        )
        result["clause_id"] = request.clause_id

        # Save negotiation
        save_negotiation(request.session_id, request.clause_id, result)

        return JSONResponse(content=result)

    except Exception as e:
        logger.error("Negotiation failed: %s", e)
        raise HTTPException(
            status_code=500,
            detail="Negotiation simulation failed. Please try again.",
        )


# ─── Voice Q&A ───────────────────────────────────────────────────────────────

@app.post("/api/voice-qa")
async def voice_qa(
    audio: UploadFile = File(...),
    session_id: str = Form(...),
    language: str = Form("en"),
):
    """
    Process voice question about the contract.
    Accepts WebM, MP3, WAV audio files.
    """
    session = get_session(session_id)
    if not session or not session.get("analysis"):
        raise HTTPException(status_code=404, detail="Session not found.")

    analysis = session["analysis"]

    try:
        # Read audio
        audio_bytes = await audio.read()
        mime_type = audio.content_type or "audio/webm"

        # Transcribe with Gemini
        transcribed = ""
        if gemini_service.configured:
            try:
                transcribed = await gemini_service.transcribe_audio(audio_bytes, mime_type)
            except Exception as e:
                logger.warning("Audio transcription failed: %s", e)

        if not transcribed:
            raise HTTPException(status_code=400, detail="Could not transcribe audio. Please try again or type your question.")

        # Get chat history
        chat_history = get_chat_history(session_id)
        chat_str = "\n".join([f"{m['role']}: {m['content']}" for m in chat_history[-5:]])

        # Build QA prompt
        lang_name = settings.LANGUAGES.get(language, "English")
        prompt = VOICE_QA_PROMPT.format(
            summary=analysis.get("summary", ""),
            clauses_json=json.dumps(analysis.get("clauses", []), ensure_ascii=False)[:3000],
            chat_history=chat_str,
            user_question=transcribed,
            language=lang_name,
        )

        # Get answer
        answer_data = None
        if gemini_service.configured:
            try:
                answer_data = await gemini_service.generate(prompt, temperature=0.3)
            except Exception as e:
                logger.warning("Gemini QA failed: %s", e)

        if answer_data is None:
            answer_data = {
                "answer": "I'm sorry, I couldn't process your question right now. Please try again.",
                "relevant_clauses": [],
                "confidence": "low",
                "suggestion": "",
            }

        # Save to chat history
        save_chat_message(session_id, "user", transcribed, language)
        save_chat_message(session_id, "assistant", answer_data.get("answer", ""), language)

        answer_data["transcribed_question"] = transcribed
        answer_data["detected_language"] = language

        return JSONResponse(content=answer_data)

    except HTTPException:
        raise
    except Exception as e:
        logger.error("Voice QA failed: %s", e)
        raise HTTPException(status_code=500, detail="Voice Q&A failed. Please try again.")


# ─── Text Chat Q&A ───────────────────────────────────────────────────────────

@app.post("/api/chat")
async def chat_qa(
    session_id: str = Form(...),
    question: str = Form(...),
    language: str = Form("en"),
):
    """Text-based Q&A about the contract."""
    session = get_session(session_id)
    if not session or not session.get("analysis"):
        raise HTTPException(status_code=404, detail="Session not found.")

    analysis = session["analysis"]

    chat_history = get_chat_history(session_id)
    chat_str = "\n".join([f"{m['role']}: {m['content']}" for m in chat_history[-5:]])

    lang_name = settings.LANGUAGES.get(language, "English")
    prompt = TEXT_QA_PROMPT.format(
        summary=analysis.get("summary", ""),
        clauses_json=json.dumps(analysis.get("clauses", []), ensure_ascii=False)[:3000],
        chat_history=chat_str,
        user_question=question,
        language=lang_name,
    )

    answer_data = None
    if gemini_service.configured:
        try:
            answer_data = await gemini_service.generate(prompt, temperature=0.3)
        except Exception as e:
            logger.warning("Gemini chat failed: %s", e)

    if answer_data is None:
        answer_data = {
            "answer": "I'm unable to answer right now. Please try again.",
            "relevant_clauses": [],
            "confidence": "low",
            "suggestion": "",
        }

    save_chat_message(session_id, "user", question, language)
    save_chat_message(session_id, "assistant", answer_data.get("answer", ""), language)

    return JSONResponse(content=answer_data)


# ─── Contract Comparison ─────────────────────────────────────────────────────

@app.post("/api/compare")
async def compare_contracts(
    user_file: UploadFile = File(...),
    template_type: str = Form("rent_agreement"),
    language: str = Form("en"),
):
    """Compare uploaded contract against a standard template."""
    ext = Path(user_file.filename).suffix.lower()
    if ext not in settings.ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"Unsupported file type: {ext}")

    file_bytes = await user_file.read()
    if len(file_bytes) > settings.MAX_FILE_SIZE_BYTES:
        raise HTTPException(status_code=400, detail="File too large.")

    try:
        user_text = await process_document(file_bytes, user_file.filename)
        template_text = STANDARD_TEMPLATES.get(template_type, STANDARD_TEMPLATES["rent_agreement"])

        lang_name = settings.LANGUAGES.get(language, "English")
        prompt = COMPARISON_PROMPT.format(
            doc_type=template_type,
            user_text=user_text[:6000],
            template_text=template_text,
            language=lang_name,
        )

        result = None
        if gemini_service.configured:
            try:
                result = await gemini_service.generate(prompt, temperature=0.2)
            except Exception as e:
                logger.warning("Gemini comparison failed: %s", e)

        if result is None:
            result = {
                "missing_protections": [],
                "extra_obligations": [],
                "clause_differences": [],
                "overall_comparison": "Comparison service temporarily unavailable.",
            }

        return JSONResponse(content=result)

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error("Comparison failed: %s", e)
        raise HTTPException(status_code=500, detail="Comparison failed. Please try again.")


# ─── Translation ──────────────────────────────────────────────────────────────

@app.post("/api/translate")
async def translate(request: TranslateRequest):
    """Translate existing analysis to a different language."""
    session = get_session(request.session_id)
    if not session or not session.get("analysis"):
        raise HTTPException(status_code=404, detail="Session not found.")

    try:
        translated = await translate_analysis(
            session["analysis"],
            request.target_language,
        )
        translated["language"] = request.target_language
        translated["session_id"] = request.session_id

        # Save translated version
        save_analysis(request.session_id, translated)

        return JSONResponse(content=translated)

    except Exception as e:
        logger.error("Translation failed: %s", e)
        raise HTTPException(status_code=500, detail="Translation failed. Please try again.")


# ─── WebSocket Chat ───────────────────────────────────────────────────────────

@app.websocket("/ws/chat")
async def websocket_chat(websocket: WebSocket):
    """WebSocket endpoint for streaming chat responses."""
    await websocket.accept()

    try:
        while True:
            data = await websocket.receive_json()
            session_id = data.get("session_id")
            question = data.get("question", "")
            language = data.get("language", "en")

            if not session_id:
                await websocket.send_json({"error": "session_id required"})
                continue

            session = get_session(session_id)
            if not session or not session.get("analysis"):
                await websocket.send_json({"error": "Session not found"})
                continue

            analysis = session["analysis"]
            chat_history = get_chat_history(session_id)
            chat_str = "\n".join([f"{m['role']}: {m['content']}" for m in chat_history[-5:]])

            lang_name = settings.LANGUAGES.get(language, "English")
            prompt = TEXT_QA_PROMPT.format(
                summary=analysis.get("summary", ""),
                clauses_json=json.dumps(analysis.get("clauses", []), ensure_ascii=False)[:3000],
                chat_history=chat_str,
                user_question=question,
                language=lang_name,
            )

            # Generate answer
            answer_data = None
            if gemini_service.configured:
                try:
                    answer_data = await gemini_service.generate(prompt, temperature=0.3)
                except Exception:
                    pass

            if answer_data is None:
                answer_data = {
                    "answer": "Unable to respond right now.",
                    "relevant_clauses": [],
                    "confidence": "low",
                    "suggestion": "",
                }

            save_chat_message(session_id, "user", question, language)
            save_chat_message(session_id, "assistant", answer_data.get("answer", ""), language)

            await websocket.send_json(answer_data)

    except WebSocketDisconnect:
        logger.info("WebSocket client disconnected")
    except Exception as e:
        logger.error("WebSocket error: %s", e)


# ─── Session Retrieval ────────────────────────────────────────────────────────

@app.get("/api/session/{session_id}")
async def get_session_data(session_id: str):
    """Retrieve a saved session with analysis data."""
    session = get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found.")
    return JSONResponse(content={
        "session_id": session["id"],
        "filename": session["filename"],
        "language": session["language"],
        "analysis": session.get("analysis"),
    })


# ─── Swarm (EquiMigrate) Routes ───────────────────────────────────────────────

_swarm = None


def _get_swarm():
    global _swarm
    if _swarm is None:
        _swarm = get_swarm_orchestrator()
    return _swarm


@app.post("/api/analyze-migration", response_model=SwarmAnalysisResult)
async def analyze_migration(offer: JobOffer):
    swarm = _get_swarm()
    if not swarm:
        raise HTTPException(status_code=503, detail="Swarm not configured (GEMINI_API_KEY required)")
    try:
        return await swarm.analyze_offer(offer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/scan-contract", response_model=ContractScanResult)
async def scan_contract(request: ContractScanRequest):
    swarm = _get_swarm()
    if not swarm:
        raise HTTPException(status_code=503, detail="Swarm not configured")
    try:
        return await swarm.scan_contract(request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/negotiate-strategy", response_model=NegotiationStrategyResult)
async def negotiate_strategy(request: NegotiationStrategyRequest):
    swarm = _get_swarm()
    if not swarm:
        raise HTTPException(status_code=503, detail="Swarm not configured")
    try:
        return await swarm.negotiate_strategy(request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/recommend", response_model=RecommendationResult)
async def recommend(request: RecommendationRequest):
    swarm = _get_swarm()
    if not swarm:
        raise HTTPException(status_code=503, detail="Swarm not configured")
    try:
        return await swarm.recommend(request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/voice-respond", response_model=VoiceRespondResponse)
async def voice_respond(request: VoiceRespondRequest):
    swarm = _get_swarm()
    if not swarm:
        raise HTTPException(status_code=503, detail="Swarm not configured")
    try:
        return await swarm.voice_respond(request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/translate-text", response_model=TranslateTextResponse)
async def translate_text(request: TranslateTextRequest):
    swarm = _get_swarm()
    if not swarm:
        raise HTTPException(status_code=503, detail="Swarm not configured")
    try:
        return await swarm.translate_text(request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/tts")
async def tts(request: TTSRequest):
    swarm = _get_swarm()
    if not swarm:
        raise HTTPException(status_code=503, detail="Swarm not configured")
    try:
        wav_bytes = await swarm.tts(request.text, request.voice_name or "Kore")
        if wav_bytes is None:
            raise HTTPException(status_code=500, detail="TTS failed")
        return Response(content=wav_bytes, media_type="audio/wav")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
