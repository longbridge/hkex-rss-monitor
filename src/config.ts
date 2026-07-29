import { parse } from "yaml";

export interface FeedConfig {
  /** Unique key for this feed */
  key: string;
  /** Human readable name */
  name?: string;
  /** RSS feed URL */
  url: string;
}

export interface Config {
  feeds: FeedConfig[];
}

export async function loadConfig(path = "./config.yml"): Promise<Config> {
  const config = parse(await Bun.file(path).text()) as Config;
  if (!Array.isArray(config?.feeds)) {
    throw new Error(`Invalid config: ${path} must contain a "feeds" list`);
  }
  return config;
}
