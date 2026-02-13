import { PullRequest } from '../../domain/entities/PullRequest';
import { ArchitectureReport } from '../../domain/entities/ArchitectureReport';
import { Analyzer } from '../../domain/contracts/Analyzer';
import { PolicyLoader } from '../../domain/contracts/PolicyLoader';
import { ArchitectureScoringService } from '../../domain/services/ArchitectureScoringService';
import { ReviewPublisher } from '../../domain/contracts/ReviewPublisher';
import { ReviewPipeline } from '../pipeline/ReviewPipeline';
import { ReviewContext } from '../pipeline/ReviewContext';
import { AnalyzeDependenciesStep } from '../pipeline/steps/AnalyzeDependenciesStep';
import { RuleEvaluationStep } from '../pipeline/steps/RuleEvaluationStep';
import { DriftDetectionStep } from '../pipeline/steps/DriftDetectionStep';
import { ExplainViolationsStep } from '../pipeline/steps/ExplainViolationsStep';
import { ReportingStep } from '../pipeline/steps/ReportingStep';
import { DriftDetectionService } from '../../domain/services/DriftDetectionService';
import { AIService } from '../../domain/services/AIService';

export class ReviewOrchestrator {
    constructor(
        private readonly analyzer: Analyzer,
        private readonly policyLoader: PolicyLoader,
        private readonly scoringService: ArchitectureScoringService,
        private readonly driftService: DriftDetectionService,
        private readonly aiService: AIService,
        private readonly publisher: ReviewPublisher
    ) { }

    async review(pr: PullRequest): Promise<ArchitectureReport> {
        // Build Pipeline
        const pipeline = new ReviewPipeline()
            .addStep(new AnalyzeDependenciesStep(this.analyzer))
            .addStep(new RuleEvaluationStep(this.policyLoader))
            .addStep(new DriftDetectionStep(this.driftService))
            .addStep(new ExplainViolationsStep(this.aiService))
            .addStep(new ReportingStep(this.publisher));

        // Create Context
        const context = new ReviewContext(pr.repositoryId, pr.number);
        context.pr = pr;

        // Execute
        await pipeline.execute(context);

        if (!context.report) {
            throw new Error("Pipeline completed without generating a report.");
        }

        return context.report;
    }
}
