import { Events } from "discord.js";
import { info } from "../utils/logger.js";
import { Event } from "../structures/event.js";
export default class ClientReady extends Event {
    constructor() {
        super({
            name: Events.ClientReady,
        });
    }
    async execute(client) {
        const commands = client.commands.map((command) => command.build());
        await client.application?.commands.set(commands);
        client.updatePresence();
        info(`registered ${commands.length} slash commands`);
        info(`logged in as ${client.user?.tag}`);
    }
}
//# sourceMappingURL=clientReady.js.map