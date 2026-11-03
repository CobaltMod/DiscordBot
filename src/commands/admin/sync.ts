import type { ExtendedClient } from "../../structures/client.js";
import { ChatInputCommandInteraction, PermissionFlagsBits } from "discord.js";
import { Command } from "../../structures/command.js";
import { ROLES } from "../../utils/constants.js";
import { error, main, warn } from "../../utils/embeds.js";

export default class Sync extends Command {
  public constructor() {
    super({
      name: "sync",
      description: "Cleanup each member's roles.",
      permissions: [PermissionFlagsBits.Administrator],
    });
  }

  public override async execute(
    _client: ExtendedClient,
    interaction: ChatInputCommandInteraction,
  ): Promise<void> {
    const guild = interaction.guild;
    const communityRole = guild?.roles.cache.get(ROLES.COMMUNITY);

    if (!guild || !communityRole) {
      await interaction.reply({
        embeds: [error("The community role is missing on this server.")],
        ephemeral: true,
      });
      return;
    }

    await interaction.deferReply();
    const members = await guild.members.fetch();

    const ignoredRoles = new Set(
      [
        guild.id, // @everyone role
        guild.roles.premiumSubscriberRole?.id,
        guild.roles.cache.get(ROLES.UPDATES)?.id,
        guild.roles.cache.get(ROLES.QOTD)?.id,
        guild.roles.cache.get(ROLES.SUPPORT)?.id,
      ].filter((id): id is string => id != null),
    );

    await interaction.editReply({
      embeds: [warn(`Starting sync for ${members.size} members...`)],
    });

    for (const member of members.values()) {
      if (member.user.bot) continue;

      const realRoles = member.roles.cache.filter(
        (role) => !ignoredRoles.has(role.id) && role.id !== communityRole.id,
      );

      const highestRealRole = realRoles.size
        ? realRoles.reduce((a, b) => (b.position > a.position ? b : a))
        : null;

      const chosenRole = highestRealRole ?? communityRole;
      const rolesToRemove = realRoles.filter((role) => role.id !== chosenRole.id);

      if (rolesToRemove.size > 0) {
        await member.roles.remove(rolesToRemove).catch(() => {});
      }

      if (!member.roles.cache.has(chosenRole.id)) {
        await member.roles.add(chosenRole).catch(() => {});
      }
    }

    await interaction.editReply({
      embeds: [main(`Finished sync for all ${members.size} members!`)],
    });
  }
}
