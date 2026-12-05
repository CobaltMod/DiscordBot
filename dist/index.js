import { ExtendedClient } from "./structures/client.js";
process.loadEnvFile();
(async () => {
    const client = new ExtendedClient({
        botToken: process.env.DISCORD_BOT_TOKEN,
        githubSecret: process.env.GITHUB_WEBHOOK_SECRET,
        smeeProxyUrl: process.env.SMEE_WEBHOOK_PROXY_URL,
        port: parseInt(process.env.PORT),
    });
    void client.start();
})();
//# sourceMappingURL=index.js.map