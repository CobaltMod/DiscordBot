import { Events, Interaction } from "discord.js";
import type { ExtendedClient } from "../structures/client.js";
import { Event } from "../structures/event.js";
export default class InteractionCreate extends Event<Events.InteractionCreate> {
    constructor();
    execute(client: ExtendedClient, interaction: Interaction): Promise<void>;
}
