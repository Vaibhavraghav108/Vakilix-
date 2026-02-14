"""
Vakilix++ — Contract Comparison Prompts
"""

COMPARISON_PROMPT = """
Compare user's contract against a standard template for a {doc_type}.

User's Contract Text:
{user_text}

Standard Template Reference:
{template_text}

Return ONLY this JSON in {language} (no markdown, no code fences):

{{
  "missing_protections": [
    {{
      "clause_title": "what's missing",
      "importance": "critical|important|nice_to_have",
      "description": "what this protection does (in {language})",
      "standard_language": "example of how this is typically written (in {language})"
    }}
  ],
  "extra_obligations": [
    {{
      "clause_id": "from user contract",
      "clause_text": "the extra obligation",
      "uncommon_reason": "why this is not standard (in {language})",
      "concern_level": "high|medium|low"
    }}
  ],
  "clause_differences": [
    {{
      "clause_type": "e.g., notice period, deposit, termination",
      "user_version": "what user's contract says",
      "standard_version": "what's typical",
      "difference_impact": "how this affects user (in {language})"
    }}
  ],
  "overall_comparison": "brief assessment of how user's contract compares to standard (in {language})"
}}

Rules:
- Return ONLY valid JSON
- Be thorough — identify at least 3 items in each category if possible
- Focus on practical impact for the user
- Stay neutral and analytical
- Write all text fields in {language}
"""


# Standard templates for comparison (embedded so no external files needed)
STANDARD_TEMPLATES = {
    "rent_agreement": """
STANDARD RENT AGREEMENT TEMPLATE (Reference):
1. Security Deposit: Typically 1-2 months rent, fully refundable within 30 days of vacating.
2. Notice Period: 1-2 months advance notice from either party for termination.
3. Maintenance: Landlord responsible for structural repairs; tenant for minor maintenance.
4. Rent Escalation: Annual increase capped at 5-10%.
5. Lock-in Period: 6-12 months with mutual agreement.
6. Subletting: Requires written consent from landlord.
7. Property Inspection: Landlord to give 24-hour notice before visits.
8. Utilities: Tenant pays for electricity, water, gas during tenancy.
9. Furnishing: Inventory list attached with condition report.
10. Dispute Resolution: Mediation first before legal proceedings.
11. Termination: Either party can terminate with notice; deposit returned minus damages.
12. Registration: Agreement to be registered per local laws.
""",
    "employment_contract": """
STANDARD EMPLOYMENT CONTRACT TEMPLATE (Reference):
1. Probation: 3-6 months with notice period of 1 month during probation.
2. Notice Period: 1-3 months from either party after confirmation.
3. Working Hours: 8-9 hours per day, 5 days a week.
4. Leave Policy: 18-24 paid leaves, 12 sick leaves, public holidays as per calendar.
5. Salary Structure: Clear breakdown of basic, HRA, allowances, deductions.
6. Non-Compete: Reasonable scope (same industry, 6-12 months, limited geography).
7. Intellectual Property: Work product owned by employer during employment.
8. Confidentiality: Reasonable NDA covering trade secrets, not general knowledge.
9. Termination: For cause clearly defined; severance for without-cause termination.
10. Benefits: PF, Gratuity, Insurance as per statutory requirements.
11. Performance Review: Annual review with clear criteria.
12. Grievance: Internal mechanism for dispute resolution.
""",
    "service_agreement": """
STANDARD SERVICE AGREEMENT TEMPLATE (Reference):
1. Scope: Clear description of services to be provided.
2. Payment Terms: 30-day payment cycle, milestone-based or monthly.
3. Liability: Limited to contract value; mutual indemnification.
4. Termination: 30-day notice from either party.
5. Intellectual Property: Clear ownership terms for deliverables.
6. Confidentiality: Mutual NDA with reasonable duration (2-3 years).
7. Warranties: Service provider warrants quality of work.
8. Force Majeure: Neither party liable for events beyond control.
9. Dispute Resolution: Arbitration as first recourse.
10. Amendments: Written consent from both parties required.
""",
    "loan_agreement": """
STANDARD LOAN AGREEMENT TEMPLATE (Reference):
1. Interest Rate: Clearly stated (fixed or variable with caps).
2. Repayment Schedule: Monthly EMI with clear dates and amounts.
3. Prepayment: Allowed with reasonable or no penalty after initial period.
4. Late Payment: Penalty capped at reasonable percentage.
5. Collateral: Clearly described with valuation.
6. Default: Clear definition with cure period (30-60 days).
7. Insurance: Requirement clearly stated with beneficiary terms.
8. Disbursement: Timeline and conditions for fund release.
9. Foreclosure: Process clearly defined with notice period.
10. Governing Law: Jurisdiction clearly stated.
""",
}
