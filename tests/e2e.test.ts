import { Probot, ProbotOctokit } from "probot";
import nock from "nock";
import myProbotApp from "../src/main";
import { describe, test, expect, beforeEach, afterEach } from '@jest/globals';
import { Severity } from "../src/domain/value_objects/Severity";

// Mock payloads
const prPayload = require("./fixtures/pr.opened.json");

describe("Architecture Guardian E2E", () => {
    let probot: Probot;

    beforeEach(() => {
        nock.disableNetConnect();
        probot = new Probot({
            appId: 123,
            privateKey: "test",
            // disable webhooks verification
            githubToken: "test",
            Octokit: ProbotOctokit.defaults({
                retry: { enabled: false },
                throttle: { enabled: false },
            }),
        });
        myProbotApp(probot);
    });

    afterEach(() => {
        nock.cleanAll();
        nock.enableNetConnect();
    });

    test("creates a check run when a PR is opened", async () => {
        const mock = nock("https://api.github.com")
            // 1. Fetch changed files
            .get("/repos/test-owner/test-repo/pulls/1/files")
            .reply(200, [
                {
                    filename: "src/domain/rules/BadRule.ts",
                    status: "added",
                    patch: "import { GitHubAppClient } from '../../infrastructure/github/GitHubAppClient';", // VIOLATION: Domain -> Infra
                },
            ])
            // 2. Create Check Run
            .post("/repos/test-owner/test-repo/check-runs", (body: any) => {
                expect(body).toMatchObject({
                    name: "Architecture Guardian",
                    status: "completed",
                    conclusion: "failure", // Expect failure due to violation
                });
                expect(body.output.text).toContain("Domain layer must not depend on Infrastructure layer");
                return true;
            })
            .reply(200);

        // Receive a webhook event
        await probot.receive({
            id: "test-id",
            name: "pull_request",
            payload: prPayload
        });

        expect(mock.isDone()).toBe(true);
    });
});
