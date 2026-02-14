"""
Vakilix++ Pydantic Models
Request/response schemas for all API endpoints.
"""

from pydantic import BaseModel, Field
from typing import Optional
from enum import Enum


# ─── Enums ────────────────────────────────────────────────────────────────────

class RiskLevel(str, Enum):
    BALANCED = "balanced"
    ATTENTION = "attention"
    HIGH_RISK = "high_risk"


class Language(str, Enum):
    EN = "en"
    HI = "hi"
    TA = "ta"
    TE = "te"
    KN = "kn"


class DocumentType(str, Enum):
    RENT_AGREEMENT = "rent_agreement"
    EMPLOYMENT_CONTRACT = "employment_contract"
    SERVICE_AGREEMENT = "service_agreement"
    LOAN_AGREEMENT = "loan_agreement"
    OTHER = "other"


# ─── Clause Models ───────────────────────────────────────────────────────────

class Party(BaseModel):
    role: str
    name: str


class ClauseAnalysis(BaseModel):
    id: str
    number: str
    title: str
    original_text: str
    explanation: str
    risk_level: str = "balanced"
    risk_score: int = Field(ge=0, le=100, default=50)
    benefits_whom: str = "neutral"
    your_obligations: str = ""
    their_obligations: str = ""
    potential_consequence: str = ""
    why_risky: str = ""
    negotiation_priority: str = "low"


class KeyDate(BaseModel):
    date: str
    event: str


class FinancialSummary(BaseModel):
    total_payment: str = ""
    deposit: str = ""
    penalties: list[str] = []


# ─── Analysis Response ────────────────────────────────────────────────────────

class AnalysisResponse(BaseModel):
    session_id: str
    document_type: str = "other"
    overall_risk_score: int = Field(ge=0, le=100, default=50)
    summary: str = ""
    parties: list[Party] = []
    clauses: list[ClauseAnalysis] = []
    key_dates: list[KeyDate] = []
    financial_summary: Optional[FinancialSummary] = None
    missing_protections: list[str] = []
    language: str = "en"


# ─── Negotiation Models ──────────────────────────────────────────────────────

class NegotiateRequest(BaseModel):
    clause_id: str
    session_id: str
    language: str = "en"


class AgentPerspective(BaseModel):
    perspective: str = ""
    concern: str = ""
    desired_change: str = ""
    leverage: str = ""


class TheirAgentPerspective(BaseModel):
    perspective: str = ""
    justification: str = ""
    business_reason: str = ""
    flexibility: str = "medium"


class MediatorPerspective(BaseModel):
    analysis: str = ""
    fair_middle_ground: str = ""
    compromise_options: list[str] = []


class NegotiationResponse(BaseModel):
    clause_id: str
    your_agent: AgentPerspective
    their_agent: TheirAgentPerspective
    mediator: MediatorPerspective
    rewritten_clause: str = ""
    why_better: str = ""


# ─── Voice Q&A Models ────────────────────────────────────────────────────────

class VoiceQAResponse(BaseModel):
    answer: str
    relevant_clauses: list[str] = []
    confidence: str = "medium"
    suggestion: str = ""
    detected_language: str = "en"
    transcribed_question: str = ""


# ─── Comparison Models ────────────────────────────────────────────────────────

class MissingProtection(BaseModel):
    clause_title: str
    importance: str = "important"
    description: str = ""
    standard_language: str = ""


class ExtraObligation(BaseModel):
    clause_id: str = ""
    clause_text: str = ""
    uncommon_reason: str = ""
    concern_level: str = "medium"


class ClauseDifference(BaseModel):
    clause_type: str
    user_version: str = ""
    standard_version: str = ""
    difference_impact: str = ""


class ComparisonResponse(BaseModel):
    missing_protections: list[MissingProtection] = []
    extra_obligations: list[ExtraObligation] = []
    clause_differences: list[ClauseDifference] = []
    overall_comparison: str = ""


# ─── Translation Request ─────────────────────────────────────────────────────

class TranslateRequest(BaseModel):
    session_id: str
    target_language: str = "hi"


# ─── Chat Models ─────────────────────────────────────────────────────────────

class ChatMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str
    language: str = "en"


# ─── Health Check ────────────────────────────────────────────────────────────

class HealthResponse(BaseModel):
    status: str = "ok"
    gemini_configured: bool = False
    version: str = "1.0.0"
