const log = (color: string, message: string): void => {
  console.log(`${color}[discordbot] ${message}\x1b[0m`);
};

export const info = (message: string): void => {
  log("\x1b[36m", message);
};

export const success = (message: string): void => {
  log("\x1b[32m", message);
};

export const warn = (message: string): void => {
  log("\x1b[33m", message);
};

export const error = (message: string): void => {
  log("\x1b[31m", message);
};
