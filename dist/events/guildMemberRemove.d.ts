import { Events, GuildMember } from "discord.js";
import type { ExtendedClient } from "../structures/client.js";
import { Event } from "../structures/event.js";
export default class GuildMemberRemove extends Event<Events.GuildMemberRemove> {
    constructor();
    execute(client: ExtendedClient, member: GuildMember): Promise<void>;
    private buildEmbed;
}
