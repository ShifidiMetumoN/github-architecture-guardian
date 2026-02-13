import { PullRequest } from '../entities/PullRequest';
import { RuleViolation } from '../entities/RuleViolation';
import { DependencyGraph } from '../contracts/Analyzer';

export interface ArchitectureRule {
    readonly id: string;
    readonly description: string;
    check(pr: PullRequest, graph: DependencyGraph): Promise<RuleViolation[]>;
}
