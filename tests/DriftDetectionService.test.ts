import { DriftDetectionService, ViolationSignature } from '../src/domain/services/DriftDetectionService';
import { RuleViolation } from '../src/domain/entities/RuleViolation';
import * as fs from 'fs';
import * as path from 'path';

jest.mock('fs');

describe('DriftDetectionService', () => {
    let service: DriftDetectionService;
    const mockRepoPath = '/mock/repo';

    beforeEach(() => {
        service = new DriftDetectionService();
    });

    it('should return all violations if baseline does not exist', async () => {
        (fs.existsSync as jest.Mock).mockReturnValue(false);

        const violations = [
            { ruleId: 'RULE-1', filePath: { value: 'src/A.ts' }, message: 'Msg' } as RuleViolation
        ];

        const result = await service.filterNewViolations(violations, mockRepoPath);
        expect(result).toHaveLength(1);
        expect(result[0]).toBe(violations[0]);
    });

    it('should filter out violations present in baseline', async () => {
        (fs.existsSync as jest.Mock).mockReturnValue(true);

        const baseline: ViolationSignature[] = [
            { ruleId: 'RULE-1', filePath: 'src/A.ts', message: 'Msg' }
        ];
        (fs.readFileSync as jest.Mock).mockReturnValue(JSON.stringify(baseline));

        const violations = [
            { ruleId: 'RULE-1', filePath: { value: 'src/A.ts' }, message: 'Msg' } as RuleViolation, // Existing
            { ruleId: 'RULE-2', filePath: { value: 'src/B.ts' }, message: 'Msg 2' } as RuleViolation // New
        ];

        const result = await service.filterNewViolations(violations, mockRepoPath);
        expect(result).toHaveLength(1);
        expect(result[0].ruleId).toBe('RULE-2');
    });

    it('should handle corrupt baseline gracefully', async () => {
        (fs.existsSync as jest.Mock).mockReturnValue(true);
        (fs.readFileSync as jest.Mock).mockReturnValue("INVALID JSON");

        const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

        const violations = [
            { ruleId: 'RULE-1', filePath: { value: 'src/A.ts' }, message: 'Msg' } as RuleViolation
        ];

        const result = await service.filterNewViolations(violations, mockRepoPath);
        expect(result).toHaveLength(1); // Treat as new if baseline fails

        consoleSpy.mockRestore();
    });
});
