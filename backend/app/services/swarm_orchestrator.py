import os
import asyncio
import json
import base64
import wave
import io
from typing import Optional
from google import genai
from google.genai import types

from app.config import settings
from app.swarm_models import (
    JobOffer,
    AnalysisResult,
    ContractScanRequest,
    ContractScanResult,
    NegotiationStrategyRequest,
    NegotiationStrategyResult,
    RecommendationRequest,
    RecommendationResult,
    RecommendationItem,
    VoiceRespondRequest,
    VoiceRespondResponse,
    TranslateTextRequest,
    TranslateTextResponse,
)


class SwarmOrchestrator:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY")
        if not self.api_key:
            raise ValueError("GEMINI_API_KEY not found")
        self.client = genai.Client(api_key=self.api_key)
        self.model_name = getattr(settings, "GEMINI_MODEL", "gemini-2.0-flash") or "gemini-2.0-flash"

    async def _get_json_response(self, prompt: str) -> Optional[dict]:
        try:
            response = await asyncio.to_thread(
                self.client.models.generate_content,
                model=self.model_name,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                ),
            )
            return json.loads(response.text)
        except Exception as e:
            print(f"Swarm agent error: {e}")
            return None

    async def analyze_offer(self, offer: JobOffer) -> AnalysisResult:
        legal_task = self._agent_legal(offer)
        econ_task = self._agent_economist(offer)
        settler_task = self._agent_settler(offer)
        legal_res, econ_res, settler_res = await asyncio.gather(
            legal_task, econ_task, settler_task
        )
        if not legal_res or not econ_res or not settler_res:
            raise Exception(
                "One or more AI agents failed. Check your API key and try again."
            )
        risk_score = legal_res.get("risk_score", 50)
        verdict = econ_res.get("verdict", "Unable to determine")
        cost_analysis = econ_res.get("cost_analysis", "")
        advice = f"Legal Risk: {risk_score}%. {verdict}. "
        if risk_score > 70:
            advice += "CRITICAL WARNING: High legal risk. Do not proceed without lawyer."
        elif "poverty" in verdict.lower():
            advice += "Warning: improved salary recommended."
        else:
            advice += "Proceed with caution and awareness of local laws."
        return AnalysisResult(
            legal_risk=risk_score,
            economic_verdict=verdict + " | " + cost_analysis,
            culture_shocks=settler_res.get("culture_shocks", []),
            living_conditions={
                "Healthcare": settler_res.get("healthcare", "N/A"),
                "Education": settler_res.get("education", "N/A"),
                "Housing/Safety": settler_res.get("housing_safety", "N/A"),
            },
            final_advice=advice,
            hidden_costs=settler_res.get("hidden_fines", []),
        )

    async def _agent_legal(self, offer: JobOffer):
        prompt = f"""
        You are the 'Legal Guardian' agent. Analyze this job offer for migration risks.
        Origin: {offer.origin}
        Destination: {offer.destination}
        Role: {offer.job_description}
        Salary: {offer.salary}
        Full Text: {offer.offer_text}
        Task:
        1. Check compliance with {offer.origin} Emigration Acts and {offer.destination} Labor Laws.
        2. Detect signs of visa fraud or illegal contracting.
        3. Assign a risk score (0=Safe, 100=Dangerous).
        Return JSON with: "risk_score" (integer 0-100), "concerns" (array of strings)
        """
        return await self._get_json_response(prompt)

    async def _agent_economist(self, offer: JobOffer):
        prompt = f"""
        You are the 'Economist' agent. Analyze financial viability.
        Origin: {offer.origin}
        Destination: {offer.destination}
        Salary: {offer.salary}
        Task:
        1. Calculate real value using PPP.
        2. Estimate cost of living in {offer.destination}.
        3. Detect 'Poverty Traps'.
        Return JSON with: "verdict" (string), "cost_analysis" (string)
        """
        return await self._get_json_response(prompt)

    async def _agent_settler(self, offer: JobOffer):
        prompt = f"""
        You are the 'Settler' agent. Analyze social and living conditions.
        Destination: {offer.destination}
        Task:
        1. Identify fines/laws migrants often miss.
        2. List culture shocks.
        3. Assess Healthcare, Education, Housing/Safety for migrants.
        Return JSON with: "hidden_fines" (array), "culture_shocks" (array),
        "healthcare", "education", "housing_safety" (strings)
        """
        return await self._get_json_response(prompt)

    async def scan_contract(self, request: ContractScanRequest) -> ContractScanResult:
        try:
            image_bytes = base64.b64decode(request.image_data)
            prompt_text = """
            You are a multilingual contract analysis expert. Analyze this contract image.
            Tasks:
            1. Extract ALL text from the image (OCR). Preserve original language.
            2. Detect the document language.
            3. Identify red flags: passport confiscation, excessive deductions, no holidays,
               unreasonable hours, penalty clauses, unclear termination, illegal provisions,
               debt bondage indicators, restriction of movement.
            4. List negotiation points — clauses to change/remove/add.
            5. Provide a brief summary.
            Return JSON: extracted_text, detected_language, red_flags (array),
            negotiation_points (array), summary (string)
            """
            response = await asyncio.to_thread(
                self.client.models.generate_content,
                model=self.model_name,
                contents=[
                    types.Content(
                        parts=[
                            types.Part.from_bytes(
                                data=image_bytes, mime_type="image/jpeg"
                            ),
                            types.Part.from_text(text=prompt_text),
                        ]
                    )
                ],
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                ),
            )
            data = json.loads(response.text)
            return ContractScanResult(
                extracted_text=data.get("extracted_text", "Could not extract"),
                detected_language=data.get("detected_language", "Unknown"),
                red_flags=data.get("red_flags", []),
                negotiation_points=data.get("negotiation_points", []),
                summary=data.get("summary", "No summary"),
            )
        except Exception as e:
            print(f"Contract scanner error: {e}")
            return ContractScanResult(
                extracted_text=f"Error: {str(e)}",
                detected_language="Unknown",
                red_flags=["Unable to process image. Try a clearer photo."],
                negotiation_points=[],
                summary="Error",
            )

    async def negotiate_strategy(
        self, request: NegotiationStrategyRequest
    ) -> NegotiationStrategyResult:
        prompt = f"""
        You are an expert labor rights negotiator for migrant worker contracts.
        Contract text: {request.contract_text}
        User concerns: {request.user_concerns}
        Document language: {request.detected_language}
        Tasks:
        1. List problematic clauses.
        2. For each, suggest an improved version.
        3. Write a professional negotiation script (in {request.detected_language} if not English).
        4. Estimate risk reduction after changes.
        Return JSON: original_issues (array), suggested_changes (array),
        negotiation_script (string), risk_reduction (string)
        """
        result = await self._get_json_response(prompt)
        if result:
            return NegotiationStrategyResult(
                original_issues=result.get("original_issues", []),
                suggested_changes=result.get("suggested_changes", []),
                negotiation_script=result.get("negotiation_script", ""),
                risk_reduction=result.get("risk_reduction", "Unknown"),
            )
        return NegotiationStrategyResult(
            original_issues=["Could not analyze"],
            suggested_changes=["Please try again"],
            negotiation_script="Error",
            risk_reduction="Unknown",
        )

    async def recommend(
        self, request: RecommendationRequest
    ) -> RecommendationResult:
        prompt = f"""
        You are a global migration advisor. Suggest better alternatives.
        Worker: Origin {request.origin}, Destination {request.destination},
        Role {request.job_description}, Salary {request.salary},
        Legal risk {request.legal_risk or 'N/A'}%.
        Tasks:
        1. Suggest 3 alternative destinations with better legal protections, higher real wages, better QoL.
        2. For each: why better, salary range, safety score.
        Return JSON: alternatives (array of {{destination, role, salary_range, why_better, safety_score}}), summary (string)
        """
        result = await self._get_json_response(prompt)
        if result:
            alts = result.get("alternatives", [])
            return RecommendationResult(
                alternatives=[
                    RecommendationItem(
                        destination=a.get("destination", "Unknown"),
                        role=a.get("role", "Unknown"),
                        salary_range=a.get("salary_range", "Unknown"),
                        why_better=a.get("why_better", ""),
                        safety_score=a.get("safety_score", "Unknown"),
                    )
                    for a in alts
                ],
                summary=result.get("summary", ""),
            )
        return RecommendationResult(alternatives=[], summary="Could not generate.")

    async def voice_respond(
        self, request: VoiceRespondRequest
    ) -> VoiceRespondResponse:
        prompt = f"""
        You are a compassionate migration advisor. User spoke in: {request.language}.
        Message: "{request.text}"
        Respond ENTIRELY in the SAME language. Be warm, clear, concise (2-4 sentences).
        If migration/contract/safety: give specific advice. Avoid jargon.
        Return JSON: response_text (string), detected_language (string)
        """
        result = await self._get_json_response(prompt)
        if result:
            return VoiceRespondResponse(
                response_text=result.get("response_text", ""),
                detected_language=result.get("detected_language", "English"),
            )
        return VoiceRespondResponse(
            response_text="Sorry, I couldn't process that. Please try again.",
            detected_language="English",
        )

    async def translate_text(
        self, request: TranslateTextRequest
    ) -> TranslateTextResponse:
        prompt = f"""
        Translate the following into {request.target_language}. Preserve meaning and structure.
        TEXT:
        \"\"\"
        {request.text}
        \"\"\"
        Return JSON: translated_text, source_language, target_language
        """
        result = await self._get_json_response(prompt)
        if result:
            return TranslateTextResponse(
                translated_text=result.get("translated_text", ""),
                source_language=result.get("source_language", "Unknown"),
                target_language=result.get("target_language", request.target_language),
            )
        return TranslateTextResponse(
            translated_text="Translation failed.",
            source_language="Unknown",
            target_language=request.target_language,
        )

    async def tts(self, text: str, voice_name: str = "Kore") -> Optional[bytes]:
        try:
            directed = (
                "[Audio: warm, compassionate migration advisor. Calm, clear, protective.] "
                f"\n\n{text}"
            )
            response = await asyncio.to_thread(
                self.client.models.generate_content,
                model="gemini-2.0-flash-exp",
                contents=directed,
                config=types.GenerateContentConfig(
                    response_modalities=["AUDIO"],
                    speech_config=types.SpeechConfig(
                        voice_config=types.VoiceConfig(
                            prebuilt_voice_config=types.PrebuiltVoiceConfig(
                                voice_name=voice_name,
                            )
                        ),
                    ),
                ),
            )
            pcm_data = response.candidates[0].content.parts[0].inline_data.data
            wav_buffer = io.BytesIO()
            with wave.open(wav_buffer, "wb") as wf:
                wf.setnchannels(1)
                wf.setsampwidth(2)
                wf.setframerate(24000)
                wf.writeframes(pcm_data)
            wav_buffer.seek(0)
            return wav_buffer.read()
        except Exception as e:
            print(f"TTS error: {e}")
            return None


def get_swarm_orchestrator():
    try:
        if not (settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY")):
            return None
        return SwarmOrchestrator()
    except (ValueError, Exception):
        return None
