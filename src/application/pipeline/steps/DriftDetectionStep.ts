import { ReviewStep } from "../ReviewStep";
import { ReviewContext } from "../ReviewContext";
import { DriftDetectionService } from "../../../domain/services/DriftDetectionService";
import { ArchitectureReport } from "../../../domain/entities/ArchitectureReport";

export class DriftDetectionStep implements ReviewStep {
    name = "Drift Detection";

    constructor(private readonly driftService: DriftDetectionService) { }

    async execute(context: ReviewContext): Promise<void> {
        if (!context.report) return;
        if (!context.pr?.localRepoPath) {
            // Cannot check baseline if no repo path
            return;
        }

        // Filter violations to only show NEW ones?
        // Or keep all but mark them?
        // Method 1: Replace violations in report with only new ones.
        // Method 2: Add metadata.

        // For MVP, likely we only care about *new* violations to fail the build.
        // Existing violations are technical debt.

        const originalViolations = context.report.violations;
        const newViolations = await this.driftService.filterNewViolations(originalViolations, context.pr.localRepoPath);

        // Create new report with only NEW violations
        context.report = new ArchitectureReport(context.pr, newViolations);

        // Store original count in metadata for reporting
        context.metadata.set("totalViolationsCount", originalViolations.length);
        context.metadata.set("newViolationsCount", newViolations.length);
    }
}
