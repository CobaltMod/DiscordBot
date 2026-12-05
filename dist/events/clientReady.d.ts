import { Events } from "discord.js";
import { Event } from "../structures/event.js";
import type { ExtendedClient } from "../structures/client.js";
export default class ClientReady extends Event<Events.ClientReady> {
    constructor();
    execute(client: ExtendedClient): Promise<void>;
}
