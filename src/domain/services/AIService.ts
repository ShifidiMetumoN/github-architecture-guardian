import { AIProvider } from "../contracts/AIProvider";
import { RuleViolation } from "../entities/RuleViolation";
import { PromptFactory } from "./PromptFactory";

export class AIService {
    constructor(
        private readonly provider: AIProvider,
        private readonly promptFactory: PromptFactory
    ) { }

    async explainViolation(violation: RuleViolation, codeContext?: string): Promise<string> {
        const prompt = this.promptFactory.createViolationExplanationPrompt(violation, codeContext);

        const response = await this.provider.generateCompletion({
            prompt: prompt,
            temperature: 0.2
        });

        return response.content;
    }

    async suggestRefactoring(violation: RuleViolation): Promise<string> {
        // Placeholder for more complex refactoring suggestions
        return this.explainViolation(violation);
    }
}
