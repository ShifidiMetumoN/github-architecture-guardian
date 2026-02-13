import { OpenAICompatibleProvider } from '../src/infrastructure/ai/OpenAICompatibleProvider';
import nock from 'nock';

describe('OpenAICompatibleProvider', () => {
    let provider: OpenAICompatibleProvider;
    const config = {
        apiKey: 'test-key',
        baseUrl: 'https://api.deepseek.com/v1',
        model: 'deepseek-chat'
    };

    beforeEach(() => {
        provider = new OpenAICompatibleProvider(config);
        nock.cleanAll();
    });

    it('should generate completion successfully', async () => {
        const prompt = 'Explain this violation';
        const expectedResponse = 'This is an explanation.';

        const scope = nock('https://api.deepseek.com/v1')
            .post('/chat/completions', (body: any) => {
                return body.model === 'deepseek-chat' &&
                    body.messages[1].content === prompt;
            })
            .reply(200, {
                choices: [
                    { message: { content: expectedResponse } }
                ],
                usage: { prompt_tokens: 10, completion_tokens: 20 }
            });

        const result = await provider.generateCompletion({ prompt });

        expect(result.content).toBe(expectedResponse);
        expect(result.usage).toEqual({ promptTokens: 10, completionTokens: 20 });
        expect(scope.isDone()).toBe(true);
    });

    it('should throw error on API failure', async () => {
        nock('https://api.deepseek.com/v1')
            .post('/chat/completions')
            .reply(500, 'Internal Server Error');

        await expect(provider.generateCompletion({ prompt: 'test' }))
            .rejects.toThrow('AI Provider Error (500): Internal Server Error');
    });
});
