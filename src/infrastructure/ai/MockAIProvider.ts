import { AIProvider, AIRequest, AIResponse } from '../../domain/contracts/AIProvider';

export class MockAIProvider implements AIProvider {
    async generateCompletion(request: AIRequest): Promise<AIResponse> {
        console.log(`[MockAI] Generating completion for prompt: ${request.prompt.substring(0, 50)}...`);
        return {
            content: "This is a mock AI response explaining the architectural violation. Consider moving the dependency to the core layer.",
            usage: {
                promptTokens: 10,
                completionTokens: 20
            }
        };
    }
}
