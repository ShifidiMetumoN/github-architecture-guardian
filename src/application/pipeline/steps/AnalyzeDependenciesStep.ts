import { ReviewStep } from "../ReviewStep";
import { ReviewContext } from "../ReviewContext";
import { Analyzer, DependencyGraph } from "../../../domain/contracts/Analyzer";

export class AnalyzeDependenciesStep implements ReviewStep {
    name = "Analyze Dependencies";

    constructor(private readonly analyzer: Analyzer) { }

    async execute(context: ReviewContext): Promise<void> {
        if (!context.pr) throw new Error("Pull Request data missing in context");

        const graph = await this.analyzer.analyzeDependencies(context.pr);
        context.metadata.set("dependencyGraph", graph);
    }
}
