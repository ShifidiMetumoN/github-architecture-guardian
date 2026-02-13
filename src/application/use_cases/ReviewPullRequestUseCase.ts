import { ReviewOrchestrator } from '../orchestrators/ReviewOrchestrator';
import { PullRequestDTO } from '../dto/PullRequestDTO';
import { ReviewResultDTO } from '../dto/ReviewResultDTO';
import { PullRequest } from '../../domain/entities/PullRequest';
import { RepoId } from '../../domain/value_objects/RepoId';

export class ReviewPullRequestUseCase {
    constructor(private readonly orchestrator: ReviewOrchestrator) { }

    async execute(dto: PullRequestDTO): Promise<ReviewResultDTO> {
        // Convert DTO to Entity
        const pr = new PullRequest(
            String(dto.number), // ID (mocked as number string)
            dto.number,
            new RepoId(dto.owner, dto.repo),
            dto.title,
            'unknown', // Author not in DTO currently
            dto.headSha,
            dto.baseSha,
            [], // Changes not in DTO currently or handled differently
            undefined // localRepoPath
        );

        // Orchestrate Review
        const report = await this.orchestrator.review(pr);

        // Convert Report to DTO (if needed) or just return status
        return {
            status: report.violations.some(v => v.severity === 'CRITICAL' || v.severity === 'HIGH') ? 'failure' : 'success',
            report: report
        };
    }
}
