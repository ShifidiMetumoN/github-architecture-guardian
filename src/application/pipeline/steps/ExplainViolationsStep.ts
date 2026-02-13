import { ReviewStep } from "../ReviewStep";
import { ReviewContext } from "../ReviewContext";
import { AIService } from "../../../domain/services/AIService";
import { RuleViolation } from "../../../domain/entities/RuleViolation";
import { ArchitectureReport } from "../../../domain/entities/ArchitectureReport";

export class ExplainViolationsStep implements ReviewStep {
    name = "Explain Violations";

    constructor(private readonly aiService: AIService) { }

    async execute(context: ReviewContext): Promise<void> {
        if (!context.report || context.report.violations.length === 0) return;

        // For each violation, ask AI for explanation
        // To avoid excessive API calls in MVP, maybe limit to top 3 or only CRITICAL ones.
        // For now, let's just do the first 3.

        const violationsToExplain = context.report.violations.slice(0, 3);
        const newViolations = [...context.report.violations];

        for (const violation of violationsToExplain) {
            const explanation = await this.aiService.explainViolation(violation,
                // Context placeholder
                "Code snippet placeholder"
            );

            // Create new violation with explanation
            const newViolation = new RuleViolation(
                violation.ruleId,
                violation.message,
                violation.severity,
                violation.filePath,
                violation.lineNumber,
                violation.suggestedFix,
                explanation
            );

            // Replace
            const index = newViolations.indexOf(violation);
            if (index !== -1) {
                newViolations[index] = newViolation;
            }
        }

        // Update Report
        context.report = new ArchitectureReport(context.report.pullRequest, newViolations);
    }
}
