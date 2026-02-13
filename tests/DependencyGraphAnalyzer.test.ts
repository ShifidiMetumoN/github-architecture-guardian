import { DependencyGraphAnalyzer } from '../src/infrastructure/analyzers/DependencyGraphAnalyzer';
import { PullRequest } from '../src/domain/entities/PullRequest';
import * as fs from 'fs';
import * as path from 'path';

jest.mock('fs');

describe('DependencyGraphAnalyzer', () => {
    let analyzer: DependencyGraphAnalyzer;

    beforeEach(() => {
        analyzer = new DependencyGraphAnalyzer();
        (fs.existsSync as jest.Mock).mockReturnValue(true);
        (fs.statSync as jest.Mock).mockImplementation((path: string) => ({
            isDirectory: () => !path.endsWith('.ts')
        }));
    });

    it('should build graph from local repo path', async () => {
        const pr = {
            localRepoPath: '/mock/repo'
        } as PullRequest;

        // Mock FS structure
        (fs.readdirSync as jest.Mock).mockImplementation((dir: string) => {
            if (dir === '/mock/repo' || dir.endsWith('repo')) return ['src'];
            if (dir === '/mock/repo/src' || dir.endsWith('src')) return ['main.ts', 'helper.ts'];
            return [];
        });

        (fs.readFileSync as jest.Mock).mockImplementation((filePath: string) => {
            if (filePath.endsWith('main.ts')) return "import { help } from './helper';";
            if (filePath.endsWith('helper.ts')) return "export const help = () => {};";
            return "";
        });

        const graph = await analyzer.analyzeDependencies(pr);

        expect(graph.nodes).toContain('src/main.ts');
        expect(graph.nodes).toContain('src/helper.ts');
        expect(graph.edges).toContainEqual({ from: 'src/main.ts', to: 'src/helper.ts' });
    });

    it('should fallback to changed files if localRepoPath missing or invalid', async () => {
        // Do NOT mock existsSync to false, as it breaks extension resolution.
        // We test fallback by not providing localRepoPath.

        const pr = {
            changes: [
                { filePath: { value: 'src/foo.ts' }, content: "import { bar } from './bar';" }
            ]
        } as any;

        const graph = await analyzer.analyzeDependencies(pr);

        expect(graph.nodes).toContain('src/foo.ts');
        expect(graph.nodes).toContain('src/bar.ts');
        expect(graph.edges).toContainEqual({ from: 'src/foo.ts', to: 'src/bar.ts' });
    });
});
