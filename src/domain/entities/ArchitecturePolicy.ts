import { RuleConfig } from '../value_objects/RuleConfig';

export interface LayerDefinition {
    name: string;
    paths: string[]; // Glob patterns
}

export class ArchitecturePolicy {
    constructor(
        public readonly layers: LayerDefinition[],
        public readonly rules: RuleConfig[]
    ) { }

    getLayerForPath(path: string): string | undefined {
        // Basic glob matching (to be enhanced or delegated)
        // For MVP/First pass, strict prefix or simple match
        for (const layer of this.layers) {
            for (const pattern of layer.paths) {
                // Simple star matching for now, refined in infrastructure
                const regex = new RegExp('^' + pattern.replace(/\*\*/g, '.*').replace(/\*/g, '[^/]*') + '$');
                if (regex.test(path)) {
                    return layer.name;
                }
            }
        }
        return undefined;
    }
}
