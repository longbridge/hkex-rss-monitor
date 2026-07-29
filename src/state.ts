import { mkdir } from "node:fs/promises";

const SAVE_DIR = ".save";

function statePath(key: string): string {
  return `${SAVE_DIR}/${key}.state`;
}

/** Load the last checked date of the feed, `null` if never checked. */
export async function load(key: string): Promise<Date | null> {
  const file = Bun.file(statePath(key));
  if (!(await file.exists())) {
    return null;
  }

  const raw = (await file.text()).trim();
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) {
    console.log(`invalid date: ${raw} failed parse time.`);
    return null;
  }

  return date;
}

export async function save(key: string, date: Date): Promise<void> {
  await mkdir(SAVE_DIR, { recursive: true });
  await Bun.write(statePath(key), date.toISOString());
}

/** Check if the given date is newer than the last checked one. */
export async function isNew(key: string, date: Date): Promise<boolean> {
  const lastDate = await load(key);
  if (lastDate === null) {
    return true;
  }
  return date > lastDate;
}
