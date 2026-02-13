import { AIProvider, AIRequest, AIResponse } from '../../domain/contracts/AIProvider';
import fetch from 'node-fetch'; // user needs to have node-fetch or use built-in fetch in newer node

export interface OpenAICompatibleConfig {
    apiKey: string;
    baseUrl: string;
    model: string;
}

export class OpenAICompatibleProvider implements AIProvider {
    constructor(private readonly config: OpenAICompatibleConfig) { }

    async generateCompletion(request: AIRequest): Promise<AIResponse> {
        const url = `${this.config.baseUrl}/chat/completions`;

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.config.apiKey}`
                },
                body: JSON.stringify({
                    model: this.config.model,
                    messages: [
                        { role: 'system', content: request.context || 'You are a helpful architectural assistant.' },
                        { role: 'user', content: request.prompt }
                    ],
                    temperature: request.temperature || 0.7
                })
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`AI Provider Error (${response.status}): ${errorText}`);
            }

            const data = await response.json() as any;
            const content = data.choices?.[0]?.message?.content || "";
            const usage = data.usage ? {
                promptTokens: data.usage.prompt_tokens,
                completionTokens: data.usage.completion_tokens
            } : undefined;

            return {
                content,
                usage
            };

        } catch (error) {
            console.error("Failed to generate completion:", error);
            throw error; // Propagate to let caller handle or fail
        }
    }
}
