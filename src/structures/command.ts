import {
  ChatInputCommandInteraction,
  PermissionResolvable,
  PermissionsBitField,
  SlashCommandBuilder,
} from "discord.js";
import { ExtendedClient } from "./client.js";

export interface CommandOptions {
  name: string;
  description: string;
  permissions?: PermissionResolvable[];
}

export abstract class Command {
  public readonly name: string;
  public readonly description: string;
  public readonly permissions: PermissionResolvable[];

  constructor(options: CommandOptions) {
    this.name = options.name;
    this.description = options.description;
    this.permissions = options.permissions ?? [];
  }

  public build(): SlashCommandBuilder {
    const builder = new SlashCommandBuilder().setName(this.name).setDescription(this.description);

    if (this.permissions.length) {
      builder.setDefaultMemberPermissions(new PermissionsBitField(this.permissions).bitfield);
    }

    this.addOptions(builder);

    return builder;
  }

  protected addOptions(_builder: SlashCommandBuilder): void {}

  public abstract execute(
    client: ExtendedClient,
    interaction: ChatInputCommandInteraction,
  ): Promise<void>;
}
