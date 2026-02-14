"""
Vakilix++ — Translation Service
Handles language switching for analysis results.
"""

import logging
import json
from app.services.gemini_service import gemini_service
from app.config import settings

logger = logging.getLogger(__name__)


TRANSLATE_PROMPT = """
Translate the following JSON content to {language}.
ONLY translate the string VALUES, keep all JSON keys unchanged.
Keep proper names, numbers, and dates as-is.
Return ONLY valid JSON (no markdown, no fences).

JSON to translate:
{json_content}
"""


async def translate_analysis(analysis: dict, target_language: str) -> dict:
    """
    Translate analysis results to the target language.
    Preserves structure, only translates text values.
    """
    if target_language == "en":
        return analysis  # Already English

    lang_name = settings.LANGUAGES.get(target_language, "Hindi")

    # Extract translatable fields
    translatable = {
        "summary": analysis.get("summary", ""),
        "legal_framework": analysis.get("legal_framework", ""),
        "clauses": [],
    }

    for clause in analysis.get("clauses", []):
        translatable["clauses"].append({
            "id": clause["id"],
            "title": clause.get("title", ""),
            "explanation": clause.get("explanation", ""),
            "your_obligations": clause.get("your_obligations", ""),
            "their_obligations": clause.get("their_obligations", ""),
            "potential_consequence": clause.get("potential_consequence", ""),
            "why_risky": clause.get("why_risky", ""),
            "legal_basis": clause.get("legal_basis", ""),
        })

    prompt = TRANSLATE_PROMPT.format(
        language=lang_name,
        json_content=json.dumps(translatable, ensure_ascii=False, indent=2),
    )

    translated = None

    # Try Gemini
    if gemini_service.configured:
        try:
            translated = await gemini_service.generate(prompt, temperature=0.1)
        except Exception as e:
            logger.warning("Gemini translation failed: %s", e)

    if translated is None:
        return analysis

    # Merge translations back
    result = {**analysis}
    result["summary"] = translated.get("summary", analysis.get("summary", ""))
    result["legal_framework"] = translated.get("legal_framework", analysis.get("legal_framework", ""))
    result["language"] = target_language

    translated_clauses = {c["id"]: c for c in translated.get("clauses", [])}
    for clause in result.get("clauses", []):
        tc = translated_clauses.get(clause["id"], {})
        clause["title"] = tc.get("title", clause.get("title", ""))
        clause["explanation"] = tc.get("explanation", clause.get("explanation", ""))
        clause["your_obligations"] = tc.get("your_obligations", clause.get("your_obligations", ""))
        clause["their_obligations"] = tc.get("their_obligations", clause.get("their_obligations", ""))
        clause["potential_consequence"] = tc.get("potential_consequence", clause.get("potential_consequence", ""))
        clause["why_risky"] = tc.get("why_risky", clause.get("why_risky", ""))
        clause["legal_basis"] = tc.get("legal_basis", clause.get("legal_basis", ""))

    return result
