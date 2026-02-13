import { PullRequest } from '../entities/PullRequest';

export interface DependencyGraph {
    nodes: string[]; // File paths
    edges: { from: string; to: string }[];
    cycles?: string[][];
}

export interface Analyzer {
    analyzeDependencies(pr: PullRequest): Promise<DependencyGraph>;
    getImports(filePath: string): Promise<string[]>;
}
