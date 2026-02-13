import { ArchitectureReport } from "../../domain/entities/ArchitectureReport";

export interface ReviewPresenter {
    present(report: ArchitectureReport): Promise<void>; // or return formatted object
    format(report: ArchitectureReport): any;
}

export class GitHubReviewPresenter implements ReviewPresenter {
    async present(report: ArchitectureReport): Promise<void> {
        // In a strict clean architecture, presenter might send data to view.
        // Here we just format data for the Infrastructure layer to use.
        throw new Error("Method not implemented.");
    }

    format(report: ArchitectureReport): { title: string; summary: string; text: string; conclusion: string } {
        const conclusion = report.violations.length > 0 ? 'failure' : 'success';
        const summary = `Found ${report.violations.length} violations.`;

        const violationDetails = report.violations.map(v => {
            let line = `- **[${v.severity}]** ${v.message} (${v.filePath.value})`;
            if (v.explanation) {
                line += `\n  > **Explanation**: ${v.explanation.replace(/\n/g, '\n  > ')}`;
            }
            return line;
        }).join('\n\n');

        const text = `### Architecture Review\n\n${violationDetails}\n\nChecked against ${report.violations.length} rules.`;

        return {
            title: 'Architecture Review Result',
            summary,
            text,
            conclusion
        };
    }
}
