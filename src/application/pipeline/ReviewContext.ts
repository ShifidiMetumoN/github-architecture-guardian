import { PullRequest } from "../../domain/entities/PullRequest";
import { ArchitectureReport } from "../../domain/entities/ArchitectureReport";
import { RepoId } from "../../domain/value_objects/RepoId";

/**
 * Shared context state passed between pipeline steps.
 */
export class ReviewContext {
    public pr?: PullRequest;
    public report?: ArchitectureReport;
    public metadata: Map<string, any> = new Map();
    public startTime: Date = new Date();

    constructor(
        public readonly repoId: RepoId,
        public readonly prNumber: number
    ) { }

    get durationMs(): number {
        return new Date().getTime() - this.startTime.getTime();
    }
}
