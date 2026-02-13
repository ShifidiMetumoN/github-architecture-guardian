import { ReviewContext } from "./ReviewContext";
import { ReviewStep } from "./ReviewStep";

export class ReviewPipeline {
    private steps: ReviewStep[] = [];

    addStep(step: ReviewStep): ReviewPipeline {
        this.steps.push(step);
        return this;
    }

    async execute(context: ReviewContext): Promise<void> {
        console.log(`Starting Review Pipeline for PR #${context.prNumber}...`);

        for (const step of this.steps) {
            console.log(`[Pipeline] Executing step: ${step.name}`);
            try {
                await step.execute(context);
            } catch (error) {
                console.error(`[Pipeline] Error in step '${step.name}':`, error);
                throw error; // Or handle gracefully depending on strategy
            }
        }

        console.log(`Review Pipeline completed in ${context.durationMs}ms.`);
    }
}
