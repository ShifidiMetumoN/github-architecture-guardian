export class RepoId {
    constructor(
        public readonly owner: string,
        public readonly name: string
    ) {
        if (!owner) throw new Error("Repo owner cannot be empty");
        if (!name) throw new Error("Repo name cannot be empty");
    }

    toString(): string {
        return `${this.owner}/${this.name}`;
    }

    equals(other: RepoId): boolean {
        return this.owner === other.owner && this.name === other.name;
    }
}
