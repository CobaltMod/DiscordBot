import { Command } from "../../structures/command.js";
export default class Ping extends Command {
    constructor() {
        super({
            name: "ping",
            description: "Check the bot's latency.",
        });
    }
    async execute(client, interaction) {
        await interaction.reply(`Pong! ${Math.round(client.ws.ping)}ms`);
    }
}
//# sourceMappingURL=ping.js.map