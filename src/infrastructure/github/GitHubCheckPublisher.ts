import { Context } from 'probot';
import { ReviewPublisher } from '../../domain/contracts/ReviewPublisher';
import { ArchitectureReport } from '../../domain/entities/ArchitectureReport';
import { GitHubReviewPresenter } from '../../interfaces/presenters/GitHubReviewPresenter';

export class GitHubCheckPublisher implements ReviewPublisher {
    private presenter: GitHubReviewPresenter;

    constructor(private readonly context: Context<'pull_request' | 'pull_request.review_requested'>) {
        this.presenter = new GitHubReviewPresenter();
    }

    async publish(report: ArchitectureReport): Promise<void> {
        const pr = report.pullRequest;
        const { owner, repo } = this.context.repo();

        const formatted = this.presenter.format(report);

        await this.context.octokit.rest.checks.create({
            owner,
            repo,
            name: 'Architecture Guardian',
            head_sha: pr.changes.length > 0 ? 'HEAD' : this.context.payload.pull_request.head.sha, // Simplification
            status: 'completed',
            conclusion: formatted.conclusion as any,
            output: {
                title: formatted.title,
                summary: formatted.summary,
                text: formatted.text
            }
        });
    }
}
