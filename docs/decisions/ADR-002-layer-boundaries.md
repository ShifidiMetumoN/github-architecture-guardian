# ADR-002: Explicit Layer Boundary Enforcement

## Status
Accepted

## Context
Codebases tend to degrade into "Big Balls of Mud" where infrastructure concerns leak into business logic, making testing and refactoring difficult.
We need a way to strictly enforce dependency direction (e.g., Domain -> Infrastructure is forbidden).

## Decision
We will enforce **Strict Layer Boundaries** using a declarative DSL (`guardian.rules.yml`).
Every file must belong to a defined layer (Domain, Application, Infrastructure, etc.).
Dependencies between layers must follow the "Dependency Rule" (dependencies point inward).

## Alternatives Considered
- **Convention-based enforcement**: Rejected as it is easily ignored.
- **Reviewer-only enforcement**: Rejected as it doesn't scale.

## Consequences
### Positive
- Preserves Clean Architecture over time.
- Prevents vendor lock-in (Domain doesn't know about DB/Web frameworks).

### Negative
- Initial setup requires configuring layer mappings.
- May require refactoring existing "god classes" that bridge layers.

## Governance Impact
- Repositories must define their layer mapping in `architecture.layers` section of the DSL.
- Violations are flagged as HIGH severity.
