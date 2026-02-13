import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';
import { PolicyLoader } from '../../domain/contracts/PolicyLoader';
import { ArchitecturePolicy, LayerDefinition } from '../../domain/entities/ArchitecturePolicy';
import { RuleConfig } from '../../domain/value_objects/RuleConfig';
import { Severity } from '../../domain/value_objects/Severity';

interface YamlSchema {
    version: number;
    architecture: {
        layers: { name: string; paths: string[] }[];
    };
    policies: {
        id: string;
        name: string;
        description: string;
        severity: string;
        enforcement: string;
        adr?: string;
        forbiddenDependencies?: { from: string; to: string }[];
        type?: string;
        options?: any;
    }[];
}

export class YamlPolicyLoader implements PolicyLoader {
    async load(repoPath: string): Promise<ArchitecturePolicy> {
        const rulesPath = path.join(repoPath, 'architecture', 'guardian.rules.yml');

        if (!fs.existsSync(rulesPath)) {
            // Fallback or error? For now, throw to enforce presence as per requirements
            // "Required DSL File Location: All repositories governed by this platform must include /architecture/guardian.rules.yml"
            throw new Error(`Architecture rules file not found at ${rulesPath}`);
        }

        const content = fs.readFileSync(rulesPath, 'utf8');
        const parsed = yaml.load(content) as YamlSchema;

        // Validate Version (MVP: just check it exists)
        if (!parsed.version) {
            throw new Error("Invalid rules file: missing version");
        }

        // Map Layers
        const layers: LayerDefinition[] = parsed.architecture.layers.map(l => ({
            name: l.name,
            paths: l.paths
        }));

        // Map Rules
        const rules: RuleConfig[] = parsed.policies.map(p => ({
            id: p.id,
            type: p.type || 'LAYER_CONSTRAINT', // Default type
            description: p.description,
            severity: this.mapSeverity(p.severity),
            adr: p.adr,
            options: {
                forbiddenDependencies: p.forbiddenDependencies,
                enforcement: p.enforcement,
                ...p.options
            }
        }));

        return new ArchitecturePolicy(layers, rules);
    }

    private mapSeverity(val: string): Severity {
        switch (val?.toUpperCase()) {
            case 'CRITICAL': return Severity.CRITICAL;
            case 'HIGH': return Severity.HIGH;
            case 'MEDIUM': return Severity.MEDIUM;
            case 'LOW': return Severity.LOW;
            default: return Severity.MEDIUM;
        }
    }
}
