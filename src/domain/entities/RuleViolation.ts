import { Severity } from '../value_objects/Severity';
import { FilePath } from '../value_objects/FilePath';

export class RuleViolation {
    constructor(
        public readonly ruleId: string,
        public readonly message: string,
        public readonly severity: Severity,
        public readonly filePath: FilePath,
        public readonly lineNumber?: number,
        public readonly suggestedFix?: string,
        public readonly explanation?: string
    ) { }
}
