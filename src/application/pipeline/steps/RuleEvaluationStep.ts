import { ReviewStep } from "../ReviewStep";
import { ReviewContext } from "../ReviewContext";
import { PolicyLoader } from "../../../domain/contracts/PolicyLoader";
import { ConfigurableLayerRule } from "../../../domain/rules/ConfigurableLayerRule";
import { DependencyGraph } from "../../../domain/contracts/Analyzer";
import { RuleViolation } from "../../../domain/entities/RuleViolation";
import { ArchitectureReport } from "../../../domain/entities/ArchitectureReport";

export class RuleEvaluationStep implements ReviewStep {
    name = "Evaluate Architecture Rules";

    constructor(
        private readonly policyLoader: PolicyLoader
    ) { }

    async execute(context: ReviewContext): Promise<void> {
        if (!context.pr) throw new Error("PR missing");
        const graph = context.metadata.get("dependencyGraph") as DependencyGraph;
        if (!graph) throw new Error("Dependency Graph missing");

        // Load Policy
        if (!context.pr.localRepoPath) {
            throw new Error("Local repo path required for policy");
        }
        const policy = await this.policyLoader.load(context.pr.localRepoPath);

        // Instantiate Rules
        const rules = policy.rules.map(config => new ConfigurableLayerRule(config, policy));

        // Evaluate
        let violations: RuleViolation[] = [];
        for (const rule of rules) {
            const ruleViolations = await rule.check(context.pr, graph);
            violations = violations.concat(ruleViolations);
        }

        // Create Report
        context.report = new ArchitectureReport(context.pr, violations);
    }
}
