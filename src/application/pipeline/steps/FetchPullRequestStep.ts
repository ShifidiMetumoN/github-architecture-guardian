import { ReviewStep } from "../ReviewStep";
import { ReviewContext } from "../ReviewContext";
import { GitHubPullRequestFetcher } from "../../../infrastructure/github/GitHubPullRequestFetcher";

export class FetchPullRequestStep implements ReviewStep {
    name = "Fetch Pull Request Data";

    constructor(private readonly fetcher: GitHubPullRequestFetcher) { }

    async execute(context: ReviewContext): Promise<void> {
        // In a real scenario, the fetcher might need the repoId/prNumber from context
        // OR the fetcher is already scoped to the request (Probot style).
        // Assuming fetcher is scoped for now or we update fetcher interface.
        const pr = await this.fetcher.fetch();
        context.pr = pr;
    }
}
