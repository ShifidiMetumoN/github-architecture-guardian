import { ArchitectureReport } from '../../domain/entities/ArchitectureReport';

export interface ReviewResultDTO {
    status: 'success' | 'failure' | 'neutral';
    report: ArchitectureReport;
}
