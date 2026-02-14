"""
Vakilix++ — Analysis Engine
Core logic for document analysis with Gemini.
"""

import logging
import json
from app.services.gemini_service import gemini_service
from app.prompts.analysis import DOCUMENT_ANALYSIS_PROMPT
from app.config import settings

logger = logging.getLogger(__name__)


def _get_language_name(lang_code: str) -> str:
    """Convert language code to full name for prompts."""
    return settings.LANGUAGES.get(lang_code, "English")


def _validate_analysis(data: dict) -> dict:
    """Ensure analysis has required structure with sensible defaults."""
    defaults = {
        "document_type": "other",
        "overall_risk_score": 50,
        "summary": "Document analysis completed.",
        "legal_framework": "",
        "parties": [],
        "clauses": [],
        "key_dates": [],
        "financial_summary": {"total_payment": "", "deposit": "", "penalties": []},
        "missing_protections": [],
    }

    for key, default in defaults.items():
        if key not in data:
            data[key] = default

    # Validate clauses
    for i, clause in enumerate(data.get("clauses", [])):
        if "id" not in clause:
            clause["id"] = f"clause_{i + 1}"
        if "risk_level" not in clause:
            clause["risk_level"] = "balanced"
        if "risk_score" not in clause:
            clause["risk_score"] = 30
        # Clamp risk scores
        clause["risk_score"] = max(0, min(100, int(clause.get("risk_score", 30))))

    # Clamp overall risk
    data["overall_risk_score"] = max(0, min(100, int(data.get("overall_risk_score", 50))))

    return data


async def analyze_document(
    document_text: str,
    language: str = "en",
    doc_type: str = "auto",
) -> dict:
    """
    Analyze a contract document using Gemini.

    Args:
        document_text: Extracted text from the document
        language: Target language code (en, hi, ta, te, kn)
        doc_type: Document type hint or 'auto' for detection

    Returns:
        Complete analysis dictionary
    """
    lang_name = _get_language_name(language)

    # Truncate very long documents to fit context window
    max_chars = 12000
    if len(document_text) > max_chars:
        document_text = document_text[:max_chars] + "\n\n[Document truncated for analysis]"

    prompt = DOCUMENT_ANALYSIS_PROMPT.format(
        doc_type=doc_type if doc_type != "auto" else "auto-detect",
        language=lang_name,
        document_text=document_text,
    )

    analysis = None

    # Try Gemini first
    if gemini_service.configured:
        try:
            logger.info("Analyzing document with Gemini...")
            analysis = await gemini_service.generate(prompt, temperature=0.2)
            logger.info("Gemini analysis successful")
        except Exception as e:
            logger.warning("Gemini analysis failed: %s", e)

    if analysis is None:
        logger.error("AI analysis failed. Returning placeholder analysis.")
        analysis = _generate_fallback_analysis(document_text, language)

    # Validate and return
    return _validate_analysis(analysis)


def _generate_fallback_analysis(document_text: str, language: str) -> dict:
    """Generate a basic fallback analysis when AI services are unavailable."""
    # Split text into rough clauses by newlines / numbering
    paragraphs = [p.strip() for p in document_text.split("\n") if len(p.strip()) > 30]

    clauses = []
    for i, para in enumerate(paragraphs[:10]):
        clauses.append({
            "id": f"clause_{i + 1}",
            "number": str(i + 1),
            "title": f"Clause {i + 1}",
            "original_text": para[:200],
            "explanation": "AI analysis temporarily unavailable. Please review this clause manually.",
            "risk_level": "attention",
            "risk_score": 50,
            "benefits_whom": "neutral",
            "your_obligations": "",
            "their_obligations": "",
            "potential_consequence": "",
            "why_risky": "Unable to assess — AI services unavailable",
            "negotiation_priority": "medium",
        })

    return {
        "document_type": "other",
        "overall_risk_score": 50,
        "summary": "Document uploaded successfully. AI analysis services are temporarily unavailable. Showing extracted clauses for manual review.",
        "parties": [],
        "clauses": clauses,
        "key_dates": [],
        "financial_summary": {"total_payment": "", "deposit": "", "penalties": []},
        "missing_protections": [],
    }
