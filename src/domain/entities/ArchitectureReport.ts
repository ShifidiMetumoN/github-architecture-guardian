import { RuleViolation } from './RuleViolation';
import { PullRequest } from './PullRequest';
import { Severity } from '../value_objects/Severity';

export class ArchitectureReport {
    public readonly violations: RuleViolation[];
    public readonly pullRequest: PullRequest;
    public readonly status: 'PASS' | 'WARN' | 'FAIL';

    constructor(pullRequest: PullRequest, violations: RuleViolation[]) {
        this.pullRequest = pullRequest;
        this.violations = violations;
        this.status = this.calculateStatus();
    }

    private calculateStatus(): 'PASS' | 'WARN' | 'FAIL' {
        const hasCritical = this.violations.some(v => v.severity === Severity.CRITICAL || v.severity === Severity.HIGH);
        if (hasCritical) return 'FAIL';

        const hasMedium = this.violations.some(v => v.severity === Severity.MEDIUM);
        if (hasMedium) return 'WARN';

        return 'PASS';
    }

    get summary(): string {
        return `Architecture Analysis: ${this.status}. Found ${this.violations.length} violations.`;
    }
}
