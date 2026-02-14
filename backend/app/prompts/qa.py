"""
Vakilix++ — Voice Q&A Prompts
"""

VOICE_QA_PROMPT = """
User is asking a question about their contract via voice.

Document Summary:
{summary}

Full Clause Data:
{clauses_json}

Conversation History:
{chat_history}

User's Question (in {language}):
{user_question}

Provide a helpful answer in {language}.

Return ONLY this JSON (no markdown, no code fences):

{{
  "answer": "clear answer in conversational {language} (max 150 words)",
  "relevant_clauses": ["list of clause IDs that relate to this question"],
  "confidence": "high|medium|low",
  "suggestion": "optional suggestion if user should review specific clause"
}}

Rules:
- Return ONLY valid JSON
- Speak naturally like a helpful friend
- Reference specific clauses when relevant
- If info isn't in document, say so clearly
- Never provide legal advice or cite laws
- Keep answers under 150 words
- If question is unclear, ask for clarification
- Answer in {language}
"""


TEXT_QA_PROMPT = """
User is asking a text question about their contract.

Document Summary:
{summary}

Full Clause Data:
{clauses_json}

Conversation History:
{chat_history}

User's Question (in {language}):
{user_question}

Provide a helpful answer in {language}.

Return ONLY this JSON (no markdown, no code fences):

{{
  "answer": "clear answer in conversational {language} (max 150 words)",
  "relevant_clauses": ["list of clause IDs that relate to this question"],
  "confidence": "high|medium|low",
  "suggestion": "optional suggestion if user should review specific clause"
}}

Rules:
- Return ONLY valid JSON
- Be analytical, not advisory
- Reference specific clauses when relevant
- Answer in {language}
"""
