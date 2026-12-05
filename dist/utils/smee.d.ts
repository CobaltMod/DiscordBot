import { ExtendedClient } from "../structures/client.js";
export interface SmeeClientOptions {
    bot: ExtendedClient;
    source: string;
    channelId: string;
    githubSecret: string;
    port: number;
}
export declare class SmeeClient {
    private readonly bot;
    private readonly source;
    private readonly channelId;
    private readonly githubSecret;
    private readonly port;
    constructor(options: SmeeClientOptions);
    private handleWebhook;
}
