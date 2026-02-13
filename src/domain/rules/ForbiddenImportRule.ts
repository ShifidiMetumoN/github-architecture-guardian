import { ArchitectureRule } from './ArchitectureRule';
import { PullRequest } from '../entities/PullRequest';
import { RuleViolation } from '../entities/RuleViolation';
import { DependencyGraph } from '../contracts/Analyzer';
import { Severity } from '../value_objects/Severity';
import { FilePath } from '../value_objects/FilePath';

export class ForbiddenImportRule implements ArchitectureRule {
    public readonly id = 'forbidden-import';
    public readonly description = 'Check for forbidden imports';

    constructor(
        private readonly forbiddenPatterns: string[] // e.g., ['lodash', 'moment']
    ) { }

    async check(pr: PullRequest, graph: DependencyGraph): Promise<RuleViolation[]> {
        const violations: RuleViolation[] = [];

        // In a real graph, edges might represent imports of external libraries too.
        // If the graph nodes include external dependencies, we check them here.
        // Assuming graph nodes are file paths OR package names.

        for (const edge of graph.edges) {
            if (this.isForbidden(edge.to)) {
                violations.push(new RuleViolation(
                    this.id,
                    `Importing '${edge.to}' is forbidden.`,
                    Severity.MEDIUM,
                    new FilePath(edge.from)
                ));
            }
        }
        return violations;
    }

    private isForbidden(target: string): boolean {
        return this.forbiddenPatterns.some(pattern => target.includes(pattern));
    }
}
