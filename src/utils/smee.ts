import express, { type Request, type Response } from "express";
import { createHmac, timingSafeEqual } from "node:crypto";
import { EmbedBuilder } from "discord.js";
import { info, warn, error } from "./logger.js";
import { SmeeClient as SmeeProxyClient } from "smee-client";
import { ExtendedClient } from "../structures/client.js";
import { COLORS } from "./constants.js";

export interface SmeeClientOptions {
  bot: ExtendedClient;
  source: string;
  channelId: string;
  githubSecret: string;
  port: number;
}

type WebhookPayload = Record<string, unknown>;

interface CommitData {
  authors: string[];
  totalCommits: number;
  repoOwnerName: string;
  avatarUrl: string;
  repoName: string;
  branch: string;
  compareUrl: string;
  filesAdded: number;
  filesRemoved: number;
  filesModified: number;
}

interface Commit {
  author?: { username?: string };
  message?: string;
  added?: string[];
  removed?: string[];
  modified?: string[];
}

interface Repository {
  name?: string;
  owner?: { name?: string; avatar_url?: string };
}

function analyzeCommits(payload: WebhookPayload): CommitData | null {
  const commits = payload.commits;

  if (!Array.isArray(commits)) {
    return null;
  }

  const authors: string[] = [];
  let filesAdded = 0;
  let filesRemoved = 0;
  let filesModified = 0;

  for (const commit of commits as Commit[]) {
    const authorName = commit.author?.username;

    if (typeof authorName === "string" && !authors.includes(authorName)) {
      authors.push(authorName);
    }

    filesAdded += commit.added?.length ?? 0;
    filesRemoved += commit.removed?.length ?? 0;
    filesModified += commit.modified?.length ?? 0;
  }

  const repository = payload.repository as Repository | undefined;
  const ref = typeof payload.ref === "string" ? payload.ref : "";

  return {
    authors,
    totalCommits: commits.length,
    branch: ref.startsWith("refs/heads/") ? ref.slice(11) : ref,
    repoOwnerName: repository?.owner?.name ?? "",
    avatarUrl: repository?.owner?.avatar_url ?? "",
    repoName: repository?.name ?? "",
    compareUrl: (payload.compare as string) ?? "",
    filesAdded,
    filesRemoved,
    filesModified,
  };
}

function buildCommitEmbed(data: CommitData): EmbedBuilder {
  const authors = data.authors.map((name) => `\`${name}\``).join(" ") || "`unknown`";

  const summaryParts: string[] = [];

  if (data.filesAdded > 0) {
    summaryParts.push(`\`+${data.filesAdded} added\``);
  }

  if (data.filesRemoved > 0) {
    summaryParts.push(`\`-${data.filesRemoved} removed\``);
  }

  if (data.filesModified > 0) {
    summaryParts.push(`\`±${data.filesModified} modified\``);
  }

  const filesSummary = summaryParts.join(" ") || "`No file changes`";

  return new EmbedBuilder()
    .setTitle(`[${data.repoName}:${data.branch}] ${data.totalCommits} new commit(s)`)
    .setURL(data.compareUrl || null)
    .setColor(COLORS.MAIN)
    .setAuthor({ name: data.repoOwnerName, iconURL: data.avatarUrl || undefined })
    .addFields({ name: "File Changes", value: filesSummary }, { name: "Author(s)", value: authors })
    .setTimestamp(Date.now());
}

export class SmeeClient {
  private readonly bot: ExtendedClient;
  private readonly source: string;
  private readonly channelId: string;
  private readonly githubSecret: string;
  private readonly port: number;

  constructor(options: SmeeClientOptions) {
    this.bot = options.bot;
    this.source = options.source;
    this.channelId = options.channelId;
    this.githubSecret = options.githubSecret;
    this.port = options.port;

    const app = express();

    app.post("/webhook", express.raw({ type: "application/json", limit: "1mb" }), (req, res) => {
      void this.handleWebhook(req, res);
    });

    app.listen(this.port, () => {
      info(`smee: listening for webhooks on port ${this.port}`);
    });

    new SmeeProxyClient({
      source: this.source,
      target: `http://localhost:${this.port}/webhook`,
      logger: {
        info: () => {},
        error: () => {},
      },
    }).start();

    info("smee: proxy started successfully");
  }

  private async handleWebhook(req: Request, res: Response): Promise<void> {
    const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from(String(req.body), "utf8");

    if (this.githubSecret.length === 0) {
      warn("smee: GITHUB_WEBHOOK_SECRET not set, rejecting webhook");
      res.sendStatus(503);
      return;
    }

    const expected = `sha256=${createHmac("sha256", this.githubSecret).update(rawBody).digest("hex")}`;
    const signature = req.header("x-hub-signature-256") ?? "";

    if (
      signature.length !== expected.length ||
      !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
    ) {
      warn("smee: webhook signature verification failed");
      res.sendStatus(401);
      return;
    }

    res.sendStatus(200);

    if (req.header("x-github-event") !== "push") {
      return;
    }

    let payload: WebhookPayload;
    try {
      payload = JSON.parse(rawBody.toString("utf8")) as WebhookPayload;
    } catch {
      error("smee: invalid JSON in webhook payload");
      return;
    }

    const data = analyzeCommits(payload);

    if (!data) {
      return;
    }

    try {
      await this.bot.sendMessage(this.channelId, {
        embeds: [buildCommitEmbed(data)],
      });
    } catch (err) {
      error(`smee: failed to send commit message: ${err}`);
    }
  }
}
