import { ArchitectureRule } from './ArchitectureRule';
import { PullRequest } from '../entities/PullRequest';
import { RuleViolation } from '../entities/RuleViolation';
import { DependencyGraph } from '../contracts/Analyzer';
import { Severity } from '../value_objects/Severity';
import { FilePath } from '../value_objects/FilePath';

export class LayerBoundaryRule implements ArchitectureRule {
    public readonly id = 'layer-boundary';
    public readonly description = 'Enforce strictly layered architecture';

    constructor(
        private readonly config: {
            domain: string[];
            application: string[];
            infrastructure: string[];
        }
    ) { }

    async check(pr: PullRequest, graph: DependencyGraph): Promise<RuleViolation[]> {
        const violations: RuleViolation[] = [];

        // Simple logic: Check edges in graph.
        // If a node in 'domain' depends on a node in 'infrastructure', that's a violation.

        for (const edge of graph.edges) {
            if (this.isDomain(edge.from) && this.isInfrastructure(edge.to)) {
                violations.push(new RuleViolation(
                    this.id,
                    `Domain layer must not depend on Infrastructure layer.`,
                    Severity.HIGH,
                    new FilePath(edge.from)
                ));
            }
        }
        return violations;
    }

    private isDomain(path: string): boolean {
        return path.includes('src/domain');
    }

    private isInfrastructure(path: string): boolean {
        return path.includes('src/infrastructure');
    }
}
