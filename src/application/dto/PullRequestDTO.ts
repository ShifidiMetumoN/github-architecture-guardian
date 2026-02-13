export interface PullRequestDTO {
    number: number;
    title: string;
    owner: string;
    repo: string;
    headSha: string;
    baseSha: string;
    files: any[]; // Define file structure or use generic
}
