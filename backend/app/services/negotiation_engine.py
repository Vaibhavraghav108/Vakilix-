"""
Vakilix++ — Multi-Agent Negotiation Engine
Simulates 3-party negotiation for contract clauses.
"""

import logging
from app.services.gemini_service import gemini_service
from app.prompts.negotiation import NEGOTIATION_PROMPT
from app.config import settings

logger = logging.getLogger(__name__)


def _get_language_name(lang_code: str) -> str:
    return settings.LANGUAGES.get(lang_code, "English")


def _validate_negotiation(data: dict) -> dict:
    """Ensure negotiation response has correct structure."""
    defaults = {
        "your_agent": {
            "perspective": "consumer",
            "concern": "",
            "desired_change": "",
            "leverage": "",
        },
        "their_agent": {
            "perspective": "provider",
            "justification": "",
            "business_reason": "",
            "flexibility": "medium",
        },
        "mediator": {
            "analysis": "",
            "fair_middle_ground": "",
            "compromise_options": [],
        },
        "rewritten_clause": "",
        "why_better": "",
    }

    for key, default in defaults.items():
        if key not in data:
            data[key] = default
        elif isinstance(default, dict):
            for sub_key, sub_default in default.items():
                if sub_key not in data[key]:
                    data[key][sub_key] = sub_default

    return data


async def negotiate_clause(
    clause_text: str,
    risk_level: str,
    benefits_whom: str,
    why_risky: str,
    doc_type: str = "other",
    language: str = "en",
) -> dict:
    """
    Run multi-agent negotiation simulation on a clause.

    Returns dict with your_agent, their_agent, mediator, rewritten_clause.
    """
    lang_name = _get_language_name(language)

    prompt = NEGOTIATION_PROMPT.format(
        clause_text=clause_text,
        risk_level=risk_level,
        benefits_whom=benefits_whom,
        why_risky=why_risky,
        doc_type=doc_type,
        language=lang_name,
    )

    result = None

    # Try Gemini
    if gemini_service.configured:
        try:
            logger.info("Running negotiation simulation with Gemini...")
            result = await gemini_service.generate(prompt, temperature=0.4)
            logger.info("Gemini negotiation successful")
        except Exception as e:
            logger.warning("Gemini negotiation failed: %s", e)

    if result is None:
        result = {
            "your_agent": {
                "perspective": "consumer",
                "concern": "This clause may place disproportionate obligations. Consider reviewing the specific terms carefully.",
                "desired_change": "More balanced terms that protect both parties equally.",
                "leverage": "Market alternatives exist with more standard terms.",
            },
            "their_agent": {
                "perspective": "provider",
                "justification": "This clause aims to protect the provider's legitimate business interests.",
                "business_reason": "Risk mitigation and operational continuity.",
                "flexibility": "medium",
            },
            "mediator": {
                "analysis": "Both parties have valid concerns. A balanced approach would serve the long-term relationship better.",
                "fair_middle_ground": "Consider meeting in the middle with reasonable limits on both sides.",
                "compromise_options": [
                    "Add a cap or limit to soften the impact",
                    "Include a mutual review period for reassessment",
                ],
            },
            "rewritten_clause": "AI services temporarily unavailable. The clause should be rewritten to balance obligations between both parties.",
            "why_better": "A balanced clause serves both parties and reduces potential disputes.",
        }

    return _validate_negotiation(result)
