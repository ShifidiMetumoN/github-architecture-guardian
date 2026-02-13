import { ReviewContext } from "./ReviewContext";

/**
 * Represents a single step in the architecture review process.
 */
export interface ReviewStep {
    name: string;
    execute(context: ReviewContext): Promise<void>;
}
