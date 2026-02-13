import { Context } from "probot";
import { DIContainer } from "../../config/di-container";

export class WebhookController {
    static async handlePullRequest(context: Context<any>): Promise<void> {
        context.log.info(`Processing PR #${context.payload.pull_request.number}`);

        const container = DIContainer.getInstance();
        const useCase = container.getReviewPullRequestUseCase(context);

        // Map context to DTO

        // Map context to DTO
        const prDto = {
            number: context.payload.pull_request.number,
            title: context.payload.pull_request.title,
            owner: context.repo().owner,
            repo: context.repo().repo,
            headSha: context.payload.pull_request.head.sha,
            baseSha: context.payload.pull_request.base.sha,
            files: [] // Fetcher handles files
        };

        try {
            await useCase.execute(prDto);
            context.log.info("Review completed successfully.");
        } catch (error) {
            context.log.error(error, "Error during review execution");
            throw error;
        }
    }
}
