"""
Vakilix++ — Multi-Agent Negotiation Prompts
"""

NEGOTIATION_PROMPT = """
You are simulating a contract negotiation with 3 perspectives.
This is NOT legal advice — it's structured reasoning about fair contract terms.

Clause to negotiate:
{clause_text}

Current assessment:
- Risk Level: {risk_level}
- Benefits: {benefits_whom}
- Concerns: {why_risky}

Document Type: {doc_type}

Simulate these 3 agents in {language}:

Return ONLY this JSON (no markdown, no code fences):

{{
  "your_agent": {{
    "perspective": "tenant|employee|consumer",
    "concern": "why this clause is problematic from your side (max 100 words in {language})",
    "desired_change": "what you'd want to modify",
    "leverage": "what bargaining power you have"
  }},
  "their_agent": {{
    "perspective": "landlord|employer|provider",
    "justification": "why they included this clause (max 100 words in {language})",
    "business_reason": "their legitimate business interest",
    "flexibility": "low|medium|high"
  }},
  "mediator": {{
    "analysis": "neutral assessment of both positions (max 100 words in {language})",
    "fair_middle_ground": "suggested balanced approach",
    "compromise_options": ["option 1", "option 2"]
  }},
  "rewritten_clause": "A more balanced version of the clause that addresses concerns from both sides (in {language})",
  "why_better": "Explanation of how rewritten version is fairer (max 80 words in {language})"
}}

Rules:
- Return ONLY valid JSON
- Stay neutral and analytical
- Never say "you should" or "they must"
- Focus on fairness and balance
- Acknowledge legitimate interests of both parties
- Make rewritten clause realistic and implementable
- Write all text fields in {language}
"""
