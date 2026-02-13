import { ArchitectureReport } from '../entities/ArchitectureReport';

export interface ReviewPublisher {
    publish(report: ArchitectureReport): Promise<void>;
}
