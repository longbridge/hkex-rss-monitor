import { XMLParser } from "fast-xml-parser";

const BR_RE = /<br\s*\/?>/g;

/** A RSS 2.0 item */
export interface RawItem {
  guid: string;
  title: string;
  link: string;
  pubDate: string;
  description: string;
}

export class Item {
  readonly guid: string;
  title: string;
  readonly link: string;
  readonly pubDate: string;
  readonly description: string;

  #date: Date | undefined;

  constructor(raw: RawItem) {
    this.guid = raw.guid;
    this.title = raw.title;
    this.link = raw.link;
    this.pubDate = raw.pubDate;
    this.description = raw.description;
  }

  /** Parse the pubDate field into a Date */
  date(): Date {
    if (this.#date === undefined) {
      const date = new Date(this.pubDate);
      if (Number.isNaN(date.getTime())) {
        throw new Error(`Invalid pubDate: ${this.pubDate}`);
      }
      this.#date = date;
    }
    return this.#date;
  }

  formattedTitle(): string {
    return this.title.replace(BR_RE, "\n");
  }

  toMessage(): string {
    return `${this.formattedTitle()}\n\n${this.pubDate}\n\n${this.link}`;
  }
}

const parser = new XMLParser({
  trimValues: true,
  parseTagValue: false,
  isArray: (_name, jpath) => jpath === "rss.channel.item",
});

/** Parse a RSS 2.0 document into items. */
export function parseRss(xml: string): Item[] {
  const doc = parser.parse(xml) as {
    rss?: { channel?: { item?: RawItem[] } };
  };
  const items = doc.rss?.channel?.item ?? [];
  return items.map((item) => new Item(item));
}

export async function fetchRss(url: string): Promise<Item[]> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: ${res.status} ${res.statusText}`);
  }
  return parseRss(await res.text());
}
