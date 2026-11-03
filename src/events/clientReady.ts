import { ActivityType, Events, type ApplicationCommandDataResolvable } from "discord.js";
import { info } from "../utils/logger.js";
import { Event } from "../structures/event.js";
import type { ExtendedClient } from "../structures/client.js";
import { GUILD_ID } from "../utils/constants.js";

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

    const guild = client.guilds.cache.get(GUILD_ID);
    const memberCount = guild?.memberCount ?? 0;

    client.user?.setPresence({
      status: "dnd",
      activities: [
        {
          name: "Custom Status",
          state: `Watching ${memberCount} members`,
          type: ActivityType.Custom,
        },
      ],
    });

    info(`registered ${commands.length} slash commands`);
    info(`logged in as ${client.user?.tag}`);
  }
}
