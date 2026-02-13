import { YamlPolicyLoader } from '../src/infrastructure/config/YamlPolicyLoader';
import * as path from 'path';
import * as fs from 'fs';
import { Severity } from '../src/domain/value_objects/Severity';
import { describe, test, expect, beforeAll, afterAll, it } from '@jest/globals';

describe('YamlPolicyLoader', () => {
  const repoPath = path.resolve(__dirname, 'fixtures/repo');
  const rulesPath = path.join(repoPath, 'architecture');
  const rulesFile = path.join(rulesPath, 'guardian.rules.yml');

  beforeAll(() => {
    if (!fs.existsSync(rulesPath)) {
      fs.mkdirSync(rulesPath, { recursive: true });
    }
    fs.writeFileSync(rulesFile, `
version: 1
architecture:
  layers:
    - name: domain
      paths: ["src/domain/**"]
    - name: infra
      paths: ["src/infrastructure/**"]
policies:
  - id: TEST-001
    name: Test Policy
    description: Test description
    severity: HIGH
    enforcement: FAIL
    type: LAYER_CONSTRAINT
    options:
       forbiddenDependencies:
         - from: domain
           to: infra
    `);
  });

  afterAll(() => {
    fs.rmSync(repoPath, { recursive: true, force: true });
  });

  it('loads and parses rules correctly', async () => {
    const loader = new YamlPolicyLoader();
    const policy = await loader.load(repoPath);

    expect(policy.layers).toHaveLength(2);
    expect(policy.layers[0].name).toBe('domain');
    expect(policy.rules).toHaveLength(1);
    expect(policy.rules[0].id).toBe('TEST-001');
    expect(policy.rules[0].severity).toBe(Severity.HIGH);
    expect(policy.rules[0].options.forbiddenDependencies).toEqual([{ from: 'domain', to: 'infra' }]);
  });
});
