import { Severity } from './Severity';

export interface RuleConfig {
    id: string;
    type: string;
    severity: Severity;
    description: string;
    adr?: string; // Reference to ADR-XXXX
    options: Record<string, any>; // Flexible options for specific rules
}
