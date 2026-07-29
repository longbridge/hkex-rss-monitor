import { describe, expect, test } from "bun:test";
import { Item, parseRss } from "./rss.ts";

function newItem(overrides: Partial<ConstructorParameters<typeof Item>[0]> = {}): Item {
  return new Item({
    guid: "guid",
    title: "title",
    link: "link",
    pubDate: "Tue, 09 Jan 2024 17:37:24 +0800",
    description: "description",
    ...overrides,
  });
}

describe("Item", () => {
  test("date", () => {
    const t = newItem().date();
    // 2024-01-09 17:37:24 +0800 == 2024-01-09 09:37:24 UTC
    expect(t.toISOString()).toBe("2024-01-09T09:37:24.000Z");
  });

  test("date throws on invalid pubDate", () => {
    expect(() => newItem({ pubDate: "not a date" }).date()).toThrow("Invalid pubDate");
  });

  test("toMessage", () => {
    const item = newItem({
      title: "This is title<br>Next line",
      link: "https://github.com",
    });
    expect(item.toMessage()).toBe(
      "This is title\nNext line\n\nTue, 09 Jan 2024 17:37:24 +0800\n\nhttps://github.com",
    );
  });

  test("formattedTitle", () => {
    for (const br of ["<br>", "<br/>", "<br />"]) {
      const item = newItem({ title: `This is title${br}Next line` });
      expect(item.formattedTitle()).toBe("This is title\nNext line");
    }
  });
});

describe("parseRss", () => {
  const xml = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0">
  <channel>
    <title>Participant Notices</title>
    <link>https://www.hkex.com.hk</link>
    <description>HKEX news</description>
    <item>
      <guid>https://www.hkex.com.hk/a</guid>
      <title><![CDATA[First title<br>Second line]]></title>
      <link>https://www.hkex.com.hk/a</link>
      <pubDate>Tue, 09 Jan 2024 17:37:24 +0800</pubDate>
      <description>desc a</description>
    </item>
    <item>
      <guid>https://www.hkex.com.hk/b</guid>
      <title>Plain title</title>
      <link>https://www.hkex.com.hk/b</link>
      <pubDate>Wed, 10 Jan 2024 09:00:00 +0800</pubDate>
      <description>desc b</description>
    </item>
  </channel>
</rss>`;

  test("parses items", () => {
    const items = parseRss(xml);
    expect(items).toHaveLength(2);
    expect(items[0]!.formattedTitle()).toBe("First title\nSecond line");
    expect(items[0]!.link).toBe("https://www.hkex.com.hk/a");
    expect(items[1]!.date().toISOString()).toBe("2024-01-10T01:00:00.000Z");
  });

  test("keeps a single item as a list", () => {
    const single = xml.replace(/<item>[\s\S]*?<\/item>\s*<item>/, "<item>");
    expect(parseRss(single)).toHaveLength(1);
  });

  test("returns empty list when there are no items", () => {
    expect(parseRss("<rss version=\"2.0\"><channel></channel></rss>")).toEqual([]);
  });
});
