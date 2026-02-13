import { RuleViolation } from "../entities/RuleViolation";
import * as fs from 'fs';
import * as path from 'path';

export interface ViolationSignature {
    ruleId: string;
    filePath: string;
    message: string;
}

export class DriftDetectionService {
    private readonly BASELINE_FILE = 'guardian.baseline.json';

    async filterNewViolations(violations: RuleViolation[], repoPath: string): Promise<RuleViolation[]> {
        const baselinePath = path.join(repoPath, this.BASELINE_FILE);

        if (!fs.existsSync(baselinePath)) {
            // No baseline, everything is new (or maybe strict mode?)
            // For MVP, if no baseline, we treat everything as new.
            return violations;
        }

        const baselineContent = fs.readFileSync(baselinePath, 'utf-8');
        let baseline: ViolationSignature[] = [];
        try {
            baseline = JSON.parse(baselineContent);
        } catch (e) {
            console.error("Failed to parse baseline file:", e);
            // Fallback: treat everything as new if baseline is corrupt
            return violations;
        }

        const newViolations: RuleViolation[] = [];
        const baselineSet = new Set(baseline.map(b => this.createSignatureString(b)));

        for (const violation of violations) {
            const sig = this.createSignatureString({
                ruleId: violation.ruleId,
                filePath: violation.filePath.value,
                message: violation.message
            });

            if (!baselineSet.has(sig)) {
                newViolations.push(violation);
            }
        }

        return newViolations;
    }

    private createSignatureString(sig: ViolationSignature): string {
        return `${sig.ruleId}:${sig.filePath}:${sig.message}`; // Simple signature
    }
}
