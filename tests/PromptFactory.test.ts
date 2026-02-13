import { PromptFactory } from '../src/domain/services/PromptFactory';
import { RuleViolation } from '../src/domain/entities/RuleViolation';
import { Severity } from '../src/domain/value_objects/Severity';

describe('PromptFactory', () => {
    it('should generate a prompt with violation details', () => {
        const factory = new PromptFactory();
        const violation = {
            ruleId: 'no-circular-deps',
            filePath: { value: 'src/a.ts' },
            message: 'Circular dependency detected'
        } as RuleViolation;

        const prompt = factory.createViolationExplanationPrompt(violation, 'context code');

        expect(prompt).toContain('**Rule Violated**: no-circular-deps');
        expect(prompt).toContain('**File**: src/a.ts');
        expect(prompt).toContain('context code');
    });

    it('should handle missing context', () => {
        const factory = new PromptFactory();
        const violation = {
            ruleId: 'rule-1',
            filePath: { value: 'file.ts' },
            message: 'msg'
        } as RuleViolation;

        const prompt = factory.createViolationExplanationPrompt(violation);

        expect(prompt).toContain('// No code provided');
    });
});
