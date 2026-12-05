import { EmbedBuilder } from "discord.js";
import { COLORS } from "./constants.js";
const embed = (color, message) => {
    return new EmbedBuilder().setColor(color).setDescription(`**${message}**`);
};
export const main = (message) => {
    return embed(COLORS.MAIN, message);
};
export const warn = (message) => {
    return embed(COLORS.WARNING, message);
};
export const error = (message) => {
    return embed(COLORS.ERROR, message);
};
//# sourceMappingURL=embeds.js.map