# ADR-001: Deterministic Rule Engine

## Status
Accepted

## Context
We need to enforce architectural standards across thousands of repositories. 
Using AI as the primary decision maker for enforcement introduces non-determinism, hallucination risks, and lack of trust.
Engineers need to know exactly why a build failed.

## Decision
We will use a **Deterministic Rule Engine** as the sole authority for pass/fail decisions.
AI will be used **only** for explaining violations and suggesting refactors, never for the judgment itself.

## Alternatives Considered
- **AI-First Enforcement**: Rejected due to unpredictability and cost at scale.
- **Linter-only (ESLint)**: Rejected because it lacks holistic cross-file/cross-module architectural context (graph analysis).

## Consequences
### Positive
- 100% reproducible results.
- "Golden" test cases can guarantee regression safety.
- High trust from engineering teams.

### Negative
- Requires maintaining explicit rules (DSL).
- Less "magic" than a purely generative approach.

## Governance Impact
- All new rules must be codified in the DSL.
- AI prompts must accept rule outputs as ground truth.
