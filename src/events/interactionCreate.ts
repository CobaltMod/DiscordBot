import { Events, Interaction } from "discord.js";
import { error, warn } from "../utils/logger.js";
import { Event } from "../structures/event.js";
import type { ExtendedClient } from "../structures/client.js";

export default class InteractionCreate extends Event<Events.InteractionCreate> {
  public constructor() {
    super({
      name: Events.InteractionCreate,
    });
  }

  public override async execute(client: ExtendedClient, interaction: Interaction): Promise<void> {
    if (!interaction.isChatInputCommand()) {
      return;
    }

    const command = client.commands.get(interaction.commandName);

    if (!command) {
      warn(`discord: unknown command ${interaction.commandName}`);
      return;
    }

    try {
      await command.execute(client, interaction);
    } catch (exception) {
      error(`discord: command ${command.name} failed: ${String(exception)}`);

      if (interaction.deferred) {
        await interaction.editReply({ content: "Something went wrong." });
      } else if (interaction.replied) {
        await interaction.followUp({ content: "Something went wrong." });
      } else {
        await interaction.reply({ content: "Something went wrong.", ephemeral: true });
      }
    }
  }
}
