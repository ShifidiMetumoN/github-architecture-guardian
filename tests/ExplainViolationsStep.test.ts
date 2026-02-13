import { ExplainViolationsStep } from '../src/application/pipeline/steps/ExplainViolationsStep';
import { AIService } from '../src/domain/services/AIService';
import { ReviewContext } from '../src/application/pipeline/ReviewContext';
import { RuleViolation } from '../src/domain/entities/RuleViolation';
import { Severity } from '../src/domain/value_objects/Severity';

describe('ExplainViolationsStep', () => {
    let step: ExplainViolationsStep;
    let aiService: AIService;
    let context: ReviewContext;

    beforeEach(() => {
        aiService = {
            explainViolation: jest.fn().mockResolvedValue('Explanation from AI')
        } as any;
        step = new ExplainViolationsStep(aiService);
        context = new ReviewContext(1 as any, 1 as any);
    });

    it('should skip if no report or no violations', async () => {
        await step.execute(context);
        expect(aiService.explainViolation).not.toHaveBeenCalled();

        context.report = { violations: [] } as any;
        await step.execute(context);
        expect(aiService.explainViolation).not.toHaveBeenCalled();
    });

    it('should call AIService for top violations', async () => {
        const violation = { ruleId: 'R1', filePath: { value: 'file.ts' }, message: 'msg' } as RuleViolation;
        context.report = { violations: [violation] } as any;

        await step.execute(context);

        expect(aiService.explainViolation).toHaveBeenCalledWith(violation, expect.any(String));

        expect(aiService.explainViolation).toHaveBeenCalledWith(violation, expect.any(String));

        // Verify report was updated
        expect(context.report!.violations[0].explanation).toBe('Explanation from AI');
    });

    it('should limit explanations to 3', async () => {
        const violation = { ruleId: 'R1', filePath: { value: 'file.ts' }, message: 'msg' } as RuleViolation;
        // Create 5 violations
        context.report = { violations: Array(5).fill(violation) } as any;

        await step.execute(context);

        expect(aiService.explainViolation).toHaveBeenCalledTimes(3);
    });
});
