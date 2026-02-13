export class FilePath {
    private readonly _value: string;

    constructor(value: string) {
        if (!value || value.trim().length === 0) {
            throw new Error("FilePath cannot be empty");
        }
        // Normalize path separators if needed (e.g., replace backslashes with forward slashes)
        this._value = value.replace(/\\/g, '/');
    }

    get value(): string {
        return this._value;
    }

    equals(other: FilePath): boolean {
        return this._value === other.value;
    }
}
