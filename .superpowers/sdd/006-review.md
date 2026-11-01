1. Spec compliance: ✅ Missing: none. Extra: none.
2. Task quality: findings
- Important: `TDSonSalaries` is emitted only when exactly one employer TAN matches the schema. Two employers (spec edge case / UC-2) still compile as ITR-1 with the schedule omitted; if only one TAN matches, that employer is given the full salary and TDS.
- Minor: out-of-slice fact kinds and compile-time `INELIGIBLE` (RNOR, income over ₹50 lakh) are implemented but not tested.
3. Tests cover eligibility boundaries, UC-1 schema validity, the pinned tax lines, paise refusal, log redaction, and no LLM/submit; they do not cover a two-employer TDS array.
