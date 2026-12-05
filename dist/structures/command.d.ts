import { ChatInputCommandInteraction, PermissionResolvable, SlashCommandBuilder } from "discord.js";
import { ExtendedClient } from "./client.js";
export interface CommandOptions {
    name: string;
    description: string;
    permissions?: PermissionResolvable[];
}
export declare abstract class Command {
    readonly name: string;
    readonly description: string;
    readonly permissions: PermissionResolvable[];
    constructor(options: CommandOptions);
    build(): SlashCommandBuilder;
    protected addOptions(_builder: SlashCommandBuilder): void;
    abstract execute(client: ExtendedClient, interaction: ChatInputCommandInteraction): Promise<void>;
}
