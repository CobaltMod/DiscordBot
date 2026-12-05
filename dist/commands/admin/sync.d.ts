import type { ExtendedClient } from "../../structures/client.js";
import { ChatInputCommandInteraction } from "discord.js";
import { Command } from "../../structures/command.js";
export default class Sync extends Command {
    constructor();
    execute(_client: ExtendedClient, interaction: ChatInputCommandInteraction): Promise<void>;
}
