# ADR-003: Drift Detection Strategy

## Status
Accepted

## Context
Architectural rules change over time. A codebase might be compliant today but violate new rules tomorrow.
We need a strategy to handle "New Rule vs Old Code" (Drift) without blocking unrelated PRs.

## Decision
We will implement **Drift Detection** by comparing the current state against the "Baseline".
- **New Violations** (introduced in PR): Block the PR (FAIL).
- **Existing Violations** (pre-dating PR): Warning only (WARN), unless configured otherwise.

## Alternatives Considered
- **Fail on All Violations**: Rejected because it stops development on legacy codebases.
- **Ignore Existing**: Rejected because we want to visualize debt.

## Consequences
### Positive
- Allows gradual adoption in legacy systems.
- Stops the bleeding (Ratchet effect).

### Negative
- Complexity in differentiating "new" vs "existing" violations (requires diff analysis or baseline snapshots).

## Governance Impact
- The system must track the "Baseline" state (e.g., maintain a report of the main branch).
