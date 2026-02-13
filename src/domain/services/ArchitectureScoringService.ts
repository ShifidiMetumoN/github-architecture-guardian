import { ArchitectureReport } from '../entities/ArchitectureReport';
import { RuleViolation } from '../entities/RuleViolation';
import { Severity } from '../value_objects/Severity';

export class ArchitectureScoringService {
    calculateScore(report: ArchitectureReport): number {
        let score = 100;

        for (const violation of report.violations) {
            score -= this.getPenalty(violation.severity);
        }

        return Math.max(0, score);
    }

    private getPenalty(severity: Severity): number {
        switch (severity) {
            case Severity.CRITICAL: return 50;
            case Severity.HIGH: return 20;
            case Severity.MEDIUM: return 5;
            case Severity.LOW: return 1;
            default: return 0;
        }
    }
}
