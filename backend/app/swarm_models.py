from pydantic import BaseModel
from typing import List, Dict, Optional


class JobOffer(BaseModel):
    origin: str
    destination: str
    job_description: str
    salary: str
    offer_text: str


class AnalysisResult(BaseModel):
    legal_risk: int
    economic_verdict: str
    culture_shocks: List[str]
    living_conditions: Dict[str, str]
    final_advice: str
    hidden_costs: List[str]


class ContractScanRequest(BaseModel):
    image_data: str
    file_name: Optional[str] = "contract.jpg"


class ContractScanResult(BaseModel):
    extracted_text: str
    detected_language: str
    red_flags: List[str]
    negotiation_points: List[str]
    summary: str


class NegotiationStrategyRequest(BaseModel):
    contract_text: str
    user_concerns: str
    detected_language: Optional[str] = "English"


class NegotiationStrategyResult(BaseModel):
    original_issues: List[str]
    suggested_changes: List[str]
    negotiation_script: str
    risk_reduction: str


class RecommendationRequest(BaseModel):
    origin: str
    destination: str
    job_description: str
    salary: str
    legal_risk: Optional[int] = None


class RecommendationItem(BaseModel):
    destination: str
    role: str
    salary_range: str
    why_better: str
    safety_score: str


class RecommendationResult(BaseModel):
    alternatives: List[RecommendationItem]
    summary: str


class VoiceRespondRequest(BaseModel):
    text: str
    language: Optional[str] = "en"


class VoiceRespondResponse(BaseModel):
    response_text: str
    detected_language: str


class TranslateTextRequest(BaseModel):
    text: str
    target_language: str


class TranslateTextResponse(BaseModel):
    translated_text: str
    source_language: str
    target_language: str


class TTSRequest(BaseModel):
    text: str
    voice_name: Optional[str] = "Kore"


__all__ = [
    "JobOffer",
    "AnalysisResult",
    "ContractScanRequest",
    "ContractScanResult",
    "NegotiationStrategyRequest",
    "NegotiationStrategyResult",
    "RecommendationRequest",
    "RecommendationItem",
    "RecommendationResult",
    "VoiceRespondRequest",
    "VoiceRespondResponse",
    "TranslateTextRequest",
    "TranslateTextResponse",
    "TTSRequest",
]
