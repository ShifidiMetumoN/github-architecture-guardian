import { RuleViolation } from '../entities/RuleViolation';

export interface AIExplanation {
    violation: RuleViolation;
    explanation: string;
    recommendation: string;
}

export interface AIExplainer {
    explain(violation: RuleViolation, codeContext: string): Promise<AIExplanation>;
}
