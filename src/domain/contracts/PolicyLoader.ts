import { ArchitecturePolicy } from '../entities/ArchitecturePolicy';

export interface PolicyLoader {
    load(repoPath: string): Promise<ArchitecturePolicy>;
}
