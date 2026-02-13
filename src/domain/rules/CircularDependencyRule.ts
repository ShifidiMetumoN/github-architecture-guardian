import { ArchitectureRule } from './ArchitectureRule';
import { PullRequest } from '../entities/PullRequest';
import { RuleViolation } from '../entities/RuleViolation';
import { DependencyGraph } from '../contracts/Analyzer';
import { Severity } from '../value_objects/Severity';
import { FilePath } from '../value_objects/FilePath';

export class CircularDependencyRule implements ArchitectureRule {
    public readonly id = 'circular-dependency';
    public readonly description = 'Detect circular dependencies between modules';

    async check(pr: PullRequest, graph: DependencyGraph): Promise<RuleViolation[]> {
        const violations: RuleViolation[] = [];
        const visited = new Set<string>();
        const recursionStack = new Set<string>();

        // Build adjacency list for efficient traversal
        const adjList = new Map<string, string[]>();
        for (const edge of graph.edges) {
            if (!adjList.has(edge.from)) adjList.set(edge.from, []);
            adjList.get(edge.from)?.push(edge.to);
        }

        for (const node of graph.nodes) {
            if (this.detectCycle(node, adjList, visited, recursionStack)) {
                // Report specific cycle later, for now just flag the starting node
                violations.push(new RuleViolation(
                    this.id,
                    `Circular dependency detected starting from ${node}.`,
                    Severity.CRITICAL,
                    new FilePath(node)
                ));
            }
        }

        return violations;
    }

    private detectCycle(
        node: string,
        adjList: Map<string, string[]>,
        visited: Set<string>,
        stack: Set<string>
    ): boolean {
        if (stack.has(node)) return true;
        if (visited.has(node)) return false;

        visited.add(node);
        stack.add(node);

        const neighbors = adjList.get(node) || [];
        for (const neighbor of neighbors) {
            if (this.detectCycle(neighbor, adjList, visited, stack)) {
                return true;
            }
        }

        stack.delete(node);
        return false;
    }
}
