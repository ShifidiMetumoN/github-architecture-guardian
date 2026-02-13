import { Probot } from "probot";
import { WebhookController } from "./interfaces/controllers/WebhookController";

export = (app: Probot) => {
    app.log.info("Architecture Guardian loaded and ready to protect!");

    app.on(["pull_request.opened", "pull_request.synchronize"], async (context) => {
        try {
            await WebhookController.handlePullRequest(context);
        } catch (error) {
            app.log.error(error);
        }
    });
};
