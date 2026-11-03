import { ChatInputCommandInteraction } from "discord.js";
import { Command } from "../../structures/command.js";
import type { ExtendedClient } from "../../structures/client.js";

export default class Ping extends Command {
  public constructor() {
    super({
      name: "ping",
      description: "Check the bot's latency.",
    });
  }

  public override async execute(
    client: ExtendedClient,
    interaction: ChatInputCommandInteraction,
  ): Promise<void> {
    await interaction.reply(`Pong! ${Math.round(client.ws.ping)}ms`);
  }
}
