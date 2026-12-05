import {
  Collection,
  Client,
  GatewayIntentBits,
  type ClientEvents,
  MessageCreateOptions,
  ActivityType,
} from "discord.js";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Event } from "./event.js";
import { Command } from "./command.js";
import { collectFiles } from "../utils/loader.js";
import { error, warn } from "../utils/logger.js";
import { SmeeClient } from "../utils/smee.js";
import { CHANNELS, GUILD_ID } from "../utils/constants.js";

export interface ExtendedClientOptions {
  botToken: string;
  githubSecret: string;
  smeeProxyUrl: string;
  port: number;
}

export class ExtendedClient extends Client {
  private readonly smeeClient: SmeeClient;
  private readonly botToken: string;
  public readonly commands = new Collection<string, Command>();

  constructor(options: ExtendedClientOptions) {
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

  public async start(): Promise<void> {
    if (this.botToken.length === 0) {
      warn("discord: bot token not mentioned in .env");
      return;
    }

    await this.registerEvents();
    await this.registerCommands();
    await this.login(this.botToken);
  }

  public updatePresence() {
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

  public async sendMessage(
    channelId: string,
    content: string | MessageCreateOptions,
  ): Promise<void> {
    const channel = await this.channels.fetch(channelId);

    if (!channel?.isTextBased() || !("send" in channel)) {
      error(`discord: channel (${channelId}) is not text based`);
      return;
    }

    await channel.send(content);
  }

  public async registerCommands(): Promise<void> {
    const commandsDirectory = join(dirname(fileURLToPath(import.meta.url)), "..", "commands");
    const commandFiles = await collectFiles(commandsDirectory, [".ts", ".js"]);

    for (const commandPath of commandFiles) {
      const commandModule = await import(pathToFileURL(commandPath).href);

      if (!(commandModule.default?.prototype instanceof Command)) {
        continue;
      }

      const command = new commandModule.default() as Command;

      this.commands.set(command.name, command);
    }
  }

  public async registerEvents(): Promise<void> {
    const eventsDirectory = join(dirname(fileURLToPath(import.meta.url)), "..", "events");
    const eventFiles = await collectFiles(eventsDirectory);

    for (const eventPath of eventFiles) {
      const eventModule = await import(pathToFileURL(eventPath).href);

      if (!(eventModule.default?.prototype instanceof Event)) {
        continue;
      }

      const event = new eventModule.default() as Event<keyof ClientEvents>;

      const handler = (...args: unknown[]) => {
        void (
          event.execute as (client: ExtendedClient, ...eventArgs: unknown[]) => Promise<void> | void
        )(this, ...args);
      };

      if (event.once) {
        this.once(event.name, handler);
      } else {
        this.on(event.name, handler);
      }
    }
  }
}
