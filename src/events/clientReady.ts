import { Events, type ApplicationCommandDataResolvable } from "discord.js";
import { info } from "../utils/logger.js";
import { Event } from "../structures/event.js";
import type { ExtendedClient } from "../structures/client.js";

export default class ClientReady extends Event<Events.ClientReady> {
  public constructor() {
    super({
      name: Events.ClientReady,
    });
  }

  public override async execute(client: ExtendedClient): Promise<void> {
    const commands: ApplicationCommandDataResolvable[] = client.commands.map((command) =>
      command.build(),
    );

    await client.application?.commands.set(commands);

    client.updatePresence();

    info(`registered ${commands.length} slash commands`);
    info(`logged in as ${client.user?.tag}`);
  }
}
