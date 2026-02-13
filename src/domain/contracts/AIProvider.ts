export interface AIRequest {
    prompt: string;
    context?: string;
    temperature?: number;
}

export interface AIResponse {
    content: string;
    usage?: {
        promptTokens: number;
        completionTokens: number;
    };
}

export interface AIProvider {
    generateCompletion(request: AIRequest): Promise<AIResponse>;
}
