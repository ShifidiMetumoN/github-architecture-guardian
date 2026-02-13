import { DependencyGraphAnalyzer } from '../src/infrastructure/analyzers/DependencyGraphAnalyzer';
import { PullRequest } from '../src/domain/entities/PullRequest';
import * as fs from 'fs';

jest.mock('fs');

describe('DependencyGraphAnalyzer - Cycles', () => {
    let analyzer: DependencyGraphAnalyzer;

    beforeEach(() => {
        analyzer = new DependencyGraphAnalyzer();
        (fs.existsSync as jest.Mock).mockReturnValue(true);
        (fs.statSync as jest.Mock).mockImplementation((path: string) => ({
            isDirectory: () => !path.endsWith('.ts')
        }));
    });

    it('should detect simple cycle A -> B -> A', async () => {
        const pr = { localRepoPath: '/mock/repo' } as PullRequest;

        (fs.readdirSync as jest.Mock).mockImplementation((dir: string) => {
            if (dir.endsWith('src')) return ['a.ts', 'b.ts'];
            return ['src'];
        });

        (fs.readFileSync as jest.Mock).mockImplementation((filePath: string) => {
            if (filePath.endsWith('a.ts')) return "import { b } from './b';";
            if (filePath.endsWith('b.ts')) return "import { a } from './a';";
            return "";
        });

        const graph = await analyzer.analyzeDependencies(pr);
        expect(graph.cycles).toBeDefined();
        // Cycle could be detected starting from A or B.
        // Expect at least one cycle.
        expect(graph.cycles!.length).toBeGreaterThan(0);
        // Verify cycle structure: ['src/a.ts', 'src/b.ts', 'src/a.ts'] or similar
        const cycle = graph.cycles![0];
        expect(cycle).toContain('src/a.ts');
        expect(cycle).toContain('src/b.ts');
    });
});
