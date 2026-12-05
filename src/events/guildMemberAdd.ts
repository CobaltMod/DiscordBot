import { EmbedBuilder, Events, GuildMember } from "discord.js";
import type { ExtendedClient } from "../structures/client.js";
import { Event } from "../structures/event.js";
import { CHANNELS, COLORS, ROLES } from "../utils/constants.js";

export default class GuildMemberAdd extends Event<Events.GuildMemberAdd> {
  public constructor() {
    super({
      name: Events.GuildMemberAdd,
    });
  }

  public override async execute(client: ExtendedClient, member: GuildMember): Promise<void> {
    const channel = member.guild.channels.cache.get(CHANNELS.MODLOGS);

    if (!channel || !channel.isTextBased()) {
      return;
    }

    client.updatePresence();

    const embed = this.buildEmbed(member);

    await channel.send({
      embeds: [embed],
    });

    await member.roles.add(ROLES.COMMUNITY);
  }

  private buildEmbed(member: GuildMember): EmbedBuilder {
    const avatarUrl = member.user.displayAvatarURL({ size: 256 });
    const createdAt = `<t:${Math.floor(member.user.createdAt.getTime() / 1000)}:R>`;
    const joinedAt = member.joinedTimestamp
      ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`
      : "Unknown";

    return new EmbedBuilder()
      .setTitle("Member Joined")
      .setColor(COLORS.SUCCESS)
      .setThumbnail(avatarUrl)
      .setDescription(`${member.user.toString()} has joined the server.`)
      .addFields(
        { name: "Display Name", value: member.displayName || member.user.username, inline: true },
        { name: "Account Created", value: createdAt, inline: true },
        { name: "Joined Server", value: joinedAt, inline: false },
      )
      .setFooter({ text: `User ID: ${member.user.id}` })
      .setTimestamp();
  }
}
