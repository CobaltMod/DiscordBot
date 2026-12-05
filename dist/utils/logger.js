const log = (color, message) => {
    console.log(`${color}[discordbot] ${message}\x1b[0m`);
};
export const info = (message) => {
    log("\x1b[36m", message);
};
export const success = (message) => {
    log("\x1b[32m", message);
};
export const warn = (message) => {
    log("\x1b[33m", message);
};
export const error = (message) => {
    log("\x1b[31m", message);
};
//# sourceMappingURL=logger.js.map