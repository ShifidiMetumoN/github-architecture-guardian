import { ReviewStep } from "../ReviewStep";
import { ReviewContext } from "../ReviewContext";
import { ReviewPublisher } from "../../../domain/contracts/ReviewPublisher";

export class ReportingStep implements ReviewStep {
    name = "Publish Review Results";

    constructor(private readonly publisher: ReviewPublisher) { }

    async execute(context: ReviewContext): Promise<void> {
        if (!context.report) {
            console.warn("No architecture report generated to publish.");
            return;
        }
        await this.publisher.publish(context.report);
    }
}
