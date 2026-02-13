import { RuleViolation } from "../entities/RuleViolation";

export class PromptFactory {
    createViolationExplanationPrompt(violation: RuleViolation, codeContext?: string): string {
        return `
You are an expert software architect.
Analyze the following architectural rule violation and provide a clear, educational explanation of why it matters and how to fix it.

**Rule Violated**: ${violation.ruleId}
**File**: ${violation.filePath.value}
**Violation Message**: ${violation.message}

**Code Context**:
\`\`\`typescript
${codeContext || "// No code provided"}
\`\`\`

**Instructions**:
1. Explain the architectural principle behind the rule.
2. Explain specifically why this code violates it.
3. Suggest a concrete refactoring to fix the violation.
4. Keep the response concise and professional.
        `.trim();
    }
}
