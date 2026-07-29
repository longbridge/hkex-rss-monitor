import { loadConfig, type FeedConfig } from "./config.ts";
import { fetchRss, type Item } from "./rss.ts";
import { sendMessage } from "./slack.ts";
import * as state from "./state.ts";

const CI = process.env.CI !== undefined;

async function processItem(item: Item, feedConfig: FeedConfig): Promise<void> {
  if (!(await state.isNew(feedConfig.key, item.date()))) {
    return;
  }

  console.log(`New Item: ${item.title}`);

  const message = item.toMessage();
  if (CI) {
    await sendMessage(message);
  } else {
    console.log(message);
  }
}

async function main(): Promise<void> {
  const config = await loadConfig();

  for (const feedConfig of config.feeds) {
    let lastDate: Date | null = null;
    console.log(`Fetching ${feedConfig.url}`);
    const items = (await fetchRss(feedConfig.url)).reverse();

    for (const item of items) {
      await processItem(item, feedConfig);
      if (lastDate === null || item.date() > lastDate) {
        lastDate = item.date();
      }
    }

    if (lastDate !== null) {
      await state.save(feedConfig.key, lastDate);
    }
  }
}

await main();
