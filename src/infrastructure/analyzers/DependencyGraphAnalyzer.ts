import { Analyzer, DependencyGraph } from '../../domain/contracts/Analyzer';
import { PullRequest } from '../../domain/entities/PullRequest';
import * as ts from 'typescript';
import * as path from 'path';
import * as fs from 'fs';

export class DependencyGraphAnalyzer implements Analyzer {

    async analyzeDependencies(pr: PullRequest): Promise<DependencyGraph> {
        const nodes = new Set<string>();
        const edges: { from: string; to: string }[] = [];

        // Strategy:
        // 1. If localRepoPath is provided, scan all files in the repo to build a full graph.
        // 2. If not, fallback to analyzing only the changed files available in the PR object.

        const filesToAnalyze: Map<string, string> = new Map();

        if (pr.localRepoPath && fs.existsSync(pr.localRepoPath)) {
            // scan full repo
            this.scanDirectory(pr.localRepoPath, filesToAnalyze);
        } else {
            // fallback to changed files
            for (const change of pr.changes) {
                if (change.content) {
                    filesToAnalyze.set(change.filePath.value, change.content);
                }
            }
        }

        for (const [filePath, content] of filesToAnalyze) {
            nodes.add(filePath);
            const imports = this.getImportsFromSource(filePath, content);

            for (const importPath of imports) {
                const resolved = this.resolveImport(filePath, importPath, pr.localRepoPath);
                nodes.add(resolved);
                edges.push({ from: filePath, to: resolved });
            }
        }

        const graph = {
            nodes: Array.from(nodes),
            edges
        };

        const cycles = this.detectCycles(graph);

        return {
            ...graph,
            cycles
        };
    }

    private detectCycles(graph: { nodes: string[], edges: { from: string, to: string }[] }): string[][] {
        const adj = new Map<string, string[]>();
        for (const edge of graph.edges) {
            if (!adj.has(edge.from)) adj.set(edge.from, []);
            adj.get(edge.from)!.push(edge.to);
        }

        const visited = new Set<string>();
        const recursionStack = new Set<string>();
        const cycles: string[][] = [];

        const dfs = (node: string, path: string[]) => {
            visited.add(node);
            recursionStack.add(node);
            path.push(node);

            const neighbors = adj.get(node) || [];
            for (const neighbor of neighbors) {
                if (!visited.has(neighbor)) {
                    dfs(neighbor, path);
                } else if (recursionStack.has(neighbor)) {
                    // Cycle detected!
                    // Extract cycle from path
                    const cycleStartIndex = path.indexOf(neighbor);
                    cycles.push([...path.slice(cycleStartIndex), neighbor]);
                }
            }

            recursionStack.delete(node);
            path.pop();
        };

        for (const node of graph.nodes) {
            if (!visited.has(node)) {
                dfs(node, []);
            }
        }

        return cycles;
    }

    async getImports(filePath: string): Promise<string[]> {
        if (!fs.existsSync(filePath)) {
            return [];
        }
        const content = fs.readFileSync(filePath, 'utf-8');
        return this.getImportsFromSource(filePath, content);
    }

    private scanDirectory(dir: string, fileMap: Map<string, string>, rootDir: string = dir) {
        const files = fs.readdirSync(dir);
        for (const file of files) {
            const fullPath = path.join(dir, file);
            const stat = fs.statSync(fullPath);
            if (stat.isDirectory()) {
                if (file !== 'node_modules' && file !== '.git') {
                    this.scanDirectory(fullPath, fileMap, rootDir);
                }
            } else if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.js') || file.endsWith('.jsx')) {
                const relativePath = path.relative(rootDir, fullPath).replace(/\\/g, '/');
                const content = fs.readFileSync(fullPath, 'utf-8');
                fileMap.set(relativePath, content);
            }
        }
    }

    private getImportsFromSource(fileName: string, content: string): string[] {
        const imports: string[] = [];
        const sourceFile = ts.createSourceFile(
            fileName,
            content,
            ts.ScriptTarget.Latest,
            true
        );

        const visit = (node: ts.Node) => {
            if (ts.isImportDeclaration(node)) {
                if (node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
                    imports.push(node.moduleSpecifier.text);
                }
            }
            ts.forEachChild(node, visit);
        };

        visit(sourceFile);
        return imports;
    }

    private resolveImport(sourceFile: string, importPath: string, repoRoot?: string): string {
        if (importPath.startsWith('.')) {
            // It's a relative path
            const sourceDir = path.dirname(sourceFile);
            let resolved = path.join(sourceDir, importPath);

            // Normalize separators
            resolved = resolved.replace(/\\/g, '/');

            // Handle extension resolution if needed
            if (!path.extname(resolved)) {
                if (fs.existsSync(resolved + '.ts')) resolved += '.ts';
                else if (fs.existsSync(resolved + '.tsx')) resolved += '.tsx';
                else if (fs.existsSync(resolved + '.js')) resolved += '.js';
                else if (fs.existsSync(resolved + '.jsx')) resolved += '.jsx';
                // If mocking fs.existsSync always true, default to .ts for test consistency if needed, 
                // or just rely on the first match.
            }

            // Remove leading slash if sourceFile didn't have it (relative path normalization artifact)
            // path.join('src', './helper') -> 'src/helper'
            // If sourceFile was 'src/main.ts', sourceDir is 'src'.

            return resolved;
        }
        // External package or absolute alias
        return importPath;
    }
}
