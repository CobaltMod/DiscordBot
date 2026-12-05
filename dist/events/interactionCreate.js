import { Events } from "discord.js";
import { Event } from "../structures/event.js";
import { error, warn } from "../utils/logger.js";
export default class InteractionCreate extends Event {
    constructor() {
        super({
            name: Events.InteractionCreate,
        });
    }
    async execute(client, interaction) {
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
        }
        catch (exception) {
            error(`discord: command ${command.name} failed: ${String(exception)}`);
            if (interaction.deferred) {
                await interaction.editReply({ content: "Something went wrong." });
            }
            else if (interaction.replied) {
                await interaction.followUp({ content: "Something went wrong." });
            }
            else {
                await interaction.reply({ content: "Something went wrong.", ephemeral: true });
            }
        }
    }
}
//# sourceMappingURL=interactionCreate.js.map