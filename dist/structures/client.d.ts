import { Collection, Client, MessageCreateOptions } from "discord.js";
import { Command } from "./command.js";
export interface ExtendedClientOptions {
    botToken: string;
    githubSecret: string;
    smeeProxyUrl: string;
    port: number;
}
export declare class ExtendedClient extends Client {
    private readonly smeeClient;
    private readonly botToken;
    readonly commands: Collection<string, Command>;
    constructor(options: ExtendedClientOptions);
    start(): Promise<void>;
    updatePresence(): void;
    sendMessage(channelId: string, content: string | MessageCreateOptions): Promise<void>;
    registerCommands(): Promise<void>;
    registerEvents(): Promise<void>;
}
