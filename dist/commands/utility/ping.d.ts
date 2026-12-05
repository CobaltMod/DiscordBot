import { ChatInputCommandInteraction } from "discord.js";
import { Command } from "../../structures/command.js";
import type { ExtendedClient } from "../../structures/client.js";
export default class Ping extends Command {
    constructor();
    execute(client: ExtendedClient, interaction: ChatInputCommandInteraction): Promise<void>;
}
