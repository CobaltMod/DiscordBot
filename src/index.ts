import { ExtendedClient } from "./structures/client.js";

process.loadEnvFile();

(async () => {
  const client = new ExtendedClient();

  client.start({
    botToken: process.env.DISCORD_BOT_TOKEN!,
  });
})();
