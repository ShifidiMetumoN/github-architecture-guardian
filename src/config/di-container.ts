import { Context } from "probot";
import { ReviewPullRequestUseCase } from "../application/use_cases/ReviewPullRequestUseCase";
import { ReviewOrchestrator } from "../application/orchestrators/ReviewOrchestrator";
import { DependencyGraphAnalyzer } from "../infrastructure/analyzers/DependencyGraphAnalyzer";
import { YamlPolicyLoader } from "../infrastructure/config/YamlPolicyLoader";
import { ArchitectureScoringService } from "../domain/services/ArchitectureScoringService";
import { GitHubCheckPublisher } from "../infrastructure/github/GitHubCheckPublisher";
import { DriftDetectionService } from "../domain/services/DriftDetectionService";
import { MockAIProvider } from "../infrastructure/ai/MockAIProvider";
import { OpenAICompatibleProvider } from "../infrastructure/ai/OpenAICompatibleProvider";
import { AIService } from "../domain/services/AIService";
import { AIProvider } from "../domain/contracts/AIProvider";
import { PromptFactory } from "../domain/services/PromptFactory";

/**
 * Simple DI Container to manage dependencies.
 * In a larger app, use InversifyJS or similar.
 */
export class DIContainer {
    private static _instance: DIContainer;

    private constructor() { }

    public static getInstance(): DIContainer {
        if (!this._instance) {
            this._instance = new DIContainer();
        }
        return this._instance;
    }

    public getReviewPullRequestUseCase(context: Context<'pull_request' | 'pull_request.review_requested'>): ReviewPullRequestUseCase {
        const analyzer = new DependencyGraphAnalyzer();
        const policyLoader = new YamlPolicyLoader();
        const scoringService = new ArchitectureScoringService();
        const driftService = new DriftDetectionService();

        // AI Service Setup
        let aiProvider: AIProvider;
        const providerType = process.env.AI_PROVIDER || 'mock'; // Default to mock

        if (providerType === 'openai' || providerType === 'deepseek') {
            const apiKey = process.env.AI_API_KEY || '';
            const baseUrl = process.env.AI_BASE_URL || (providerType === 'deepseek' ? 'https://api.deepseek.com/v1' : 'https://api.openai.com/v1');
            const model = process.env.AI_MODEL || (providerType === 'deepseek' ? 'deepseek-chat' : 'gpt-4');

            if (!apiKey) {
                context.log.warn("AI_API_KEY not set. Falling back to MockProvider.");
                aiProvider = new MockAIProvider();
            } else {
                aiProvider = new OpenAICompatibleProvider({ apiKey, baseUrl, model });
            }
        } else {
            aiProvider = new MockAIProvider();
        }

        const promptFactory = new PromptFactory();
        const aiService = new AIService(aiProvider, promptFactory);

        const publisher = new GitHubCheckPublisher(context);

        const orchestrator = new ReviewOrchestrator(
            analyzer,
            policyLoader,
            scoringService,
            driftService,
            aiService,
            publisher
        );

        return new ReviewPullRequestUseCase(orchestrator);
    }
}
