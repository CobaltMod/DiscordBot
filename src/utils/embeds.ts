import { ColorResolvable, EmbedBuilder } from "discord.js";
import { COLORS } from "./constants.js";

const embed = (color: ColorResolvable, message: string): EmbedBuilder => {
  return new EmbedBuilder().setColor(color).setDescription(`**${message}**`);
};

export const main = (message: string): EmbedBuilder => {
  return embed(COLORS.MAIN, message);
};

export const warn = (message: string): EmbedBuilder => {
  return embed(COLORS.WARNING, message);
};

export const error = (message: string): EmbedBuilder => {
  return embed(COLORS.ERROR, message);
};
