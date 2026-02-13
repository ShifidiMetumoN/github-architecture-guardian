import { PullRequest } from '../entities/PullRequest';
import { ArchitectureReport } from '../entities/ArchitectureReport';
import { DependencyGraph } from './Analyzer';

export interface RuleEngine {
    evaluate(pr: PullRequest, graph: DependencyGraph): Promise<ArchitectureReport>;
}
