import { Collection, Client, GatewayIntentBits, ActivityType, } from "discord.js";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Event } from "./event.js";
import { Command } from "./command.js";
import { collectFiles } from "../utils/loader.js";
import { error, warn } from "../utils/logger.js";
import { SmeeClient } from "../utils/smee.js";
import { CHANNELS, GUILD_ID } from "../utils/constants.js";
export class ExtendedClient extends Client {
    smeeClient;
    botToken;
    commands = new Collection();
    constructor(options) {
        super({
            intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers],
        });
        this.smeeClient = new SmeeClient({
            bot: this,
            source: options.smeeProxyUrl,
            channelId: CHANNELS.COMMITS,
            githubSecret: options.githubSecret,
            port: options.port,
        });
        this.botToken = options.botToken;
    }
    async start() {
        if (this.botToken.length === 0) {
            warn("discord: bot token not mentioned in .env");
            return;
        }
        await this.registerEvents();
        await this.registerCommands();
        await this.login(this.botToken);
    }
    updatePresence() {
        const guild = this.guilds.cache.get(GUILD_ID);
        const memberCount = guild?.memberCount ?? 0;
        this.user?.setPresence({
            status: "dnd",
            activities: [
                {
                    name: "Custom Status",
                    state: `Watching ${memberCount} members`,
                    type: ActivityType.Custom,
                },
            ],
        });
    }
    async sendMessage(channelId, content) {
        const channel = await this.channels.fetch(channelId);
        if (!channel?.isTextBased() || !("send" in channel)) {
            error(`discord: channel (${channelId}) is not text based`);
            return;
        }
        await channel.send(content);
    }
    async registerCommands() {
        const commandsDirectory = join(dirname(fileURLToPath(import.meta.url)), "..", "commands");
        const commandFiles = await collectFiles(commandsDirectory, [".ts", ".js"]);
        for (const commandPath of commandFiles) {
            const commandModule = await import(pathToFileURL(commandPath).href);
            if (!(commandModule.default?.prototype instanceof Command)) {
                continue;
            }
            const command = new commandModule.default();
            this.commands.set(command.name, command);
        }
    }
    async registerEvents() {
        const eventsDirectory = join(dirname(fileURLToPath(import.meta.url)), "..", "events");
        const eventFiles = await collectFiles(eventsDirectory);
        for (const eventPath of eventFiles) {
            const eventModule = await import(pathToFileURL(eventPath).href);
            if (!(eventModule.default?.prototype instanceof Event)) {
                continue;
            }
            const event = new eventModule.default();
            const handler = (...args) => {
                void event.execute(this, ...args);
            };
            if (event.once) {
                this.once(event.name, handler);
            }
            else {
                this.on(event.name, handler);
            }
        }
    }
}
//# sourceMappingURL=client.js.map