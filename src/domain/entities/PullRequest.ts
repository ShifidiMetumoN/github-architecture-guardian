import { RepoId } from '../value_objects/RepoId';
import { FilePath } from '../value_objects/FilePath';

export class PullRequestChange {
    constructor(
        public readonly filePath: FilePath,
        public readonly status: 'added' | 'modified' | 'removed' | 'renamed',
        public readonly content?: string, // For added/modified files
        public readonly patch?: string // The diff patch
    ) { }
}

export class PullRequest {
    constructor(
        public readonly id: string, // GitHub PR Node ID or Number
        public readonly number: number,
        public readonly repositoryId: RepoId,
        public readonly title: string,
        public readonly author: string,
        public readonly headSha: string,
        public readonly baseSha: string,
        public readonly changes: PullRequestChange[],
        public readonly localRepoPath?: string // Path to cloned repo for analysis
    ) { }
}
