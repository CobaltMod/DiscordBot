import {
  Collection,
  Client,
  GatewayIntentBits,
  type ClientEvents,
  MessageCreateOptions,
} from "discord.js";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Event } from "./event.js";
import { Command } from "./command.js";
import { collectFiles } from "../utils/loader.js";
import { error, warn } from "../utils/logger.js";

export interface ExtendedClientOptions {
  botToken: string;
}

export class ExtendedClient extends Client {
  public readonly commands = new Collection<string, Command>();

  constructor() {
    super({
      intents: [GatewayIntentBits.Guilds],
    });
  }

  public async start(options: ExtendedClientOptions): Promise<void> {
    const token = options.botToken;

    if (token.length === 0) {
      warn("discord: bot token not mentioned in .env");
      return;
    }

    await this.registerEvents();
    await this.registerCommands();
    await this.login(token);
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
