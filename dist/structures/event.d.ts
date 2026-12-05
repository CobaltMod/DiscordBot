import { ClientEvents } from "discord.js";
import { ExtendedClient } from "./client.js";
export interface EventOptions<K extends keyof ClientEvents> {
    readonly name: K;
    readonly once?: boolean;
}
export declare abstract class Event<K extends keyof ClientEvents = keyof ClientEvents> {
    readonly name: K;
    readonly once: boolean;
    constructor(options: EventOptions<K>);
    abstract execute(client: ExtendedClient, ...args: ClientEvents[K]): Promise<void> | void;
}
