import { Context } from 'probot';
import { PullRequest, PullRequestChange } from '../../domain/entities/PullRequest';
import { RepoId } from '../../domain/value_objects/RepoId';
import { FilePath } from '../../domain/value_objects/FilePath';

export class GitHubPullRequestFetcher {
    constructor(private readonly context: Context<'pull_request'>) { }

    async fetch(): Promise<PullRequest> {
        const prPayload = this.context.payload.pull_request;
        const { owner, repo } = this.context.repo();

        // Fetch changed files
        const validFilesResponse = await this.context.octokit.rest.pulls.listFiles({
            owner,
            repo,
            pull_number: prPayload.number,
        });

        const changes: PullRequestChange[] = validFilesResponse.data.map((file: any) => {
            // For MVP getting content is expensive if we do it for all files.
            // Ideally we get 'patch' from listFiles.
            return new PullRequestChange(
                new FilePath(file.filename),
                file.status as any,
                undefined, // Content not fetched by default in listFiles, need separate call if needed or use patch
                file.patch
            );
        });

        return new PullRequest(
            String(prPayload.id),
            prPayload.number,
            new RepoId(owner, repo),
            prPayload.title,
            prPayload.user?.login || 'unknown',
            prPayload.head.sha,
            prPayload.base.sha,
            changes
        );
    }
}
