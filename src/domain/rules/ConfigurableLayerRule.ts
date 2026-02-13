import { ArchitectureRule } from './ArchitectureRule';
import { PullRequest } from '../entities/PullRequest';
import { RuleViolation } from '../entities/RuleViolation';
import { DependencyGraph } from '../contracts/Analyzer';
import { ArchitecturePolicy } from '../entities/ArchitecturePolicy';
import { RuleConfig } from '../value_objects/RuleConfig';
import { FilePath } from '../value_objects/FilePath';

export class ConfigurableLayerRule implements ArchitectureRule {
    public readonly id: string;
    public readonly description: string;
    public readonly severity: any;
    private readonly adr?: string;
    private readonly forbiddenDependencies: { from: string; to: string }[];

    constructor(config: RuleConfig, private readonly policy: ArchitecturePolicy) {
        this.id = config.id;
        this.description = config.description;
        this.severity = config.severity;
        this.adr = config.adr;
        this.forbiddenDependencies = config.options.forbiddenDependencies || [];
    }

    async check(pr: PullRequest, graph: DependencyGraph): Promise<RuleViolation[]> {
        const violations: RuleViolation[] = [];

        for (const edge of graph.edges) {
            const fromLayer = this.policy.getLayerForPath(edge.from);
            const toLayer = this.policy.getLayerForPath(edge.to);

            if (!fromLayer || !toLayer) continue; // Skip if layers not defined

            // Check against forbidden constraints
            for (const constraint of this.forbiddenDependencies) {
                if (fromLayer === constraint.from && toLayer === constraint.to) {
                    violations.push(new RuleViolation(
                        this.id,
                        `[${this.adr || 'NO-ADR'}] Violation: Layer '${fromLayer}' cannot depend on '${toLayer}'.`,
                        this.severity,
                        new FilePath(edge.from),
                        undefined,
                        `Remove dependency from ${edge.from} to ${edge.to}`
                    ));
                }
            }
        }
        return violations;
    }
}
