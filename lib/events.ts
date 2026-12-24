import { getCloudflareContext } from "@opennextjs/cloudflare";
import { emptyEvent, seedEvents, type EventInput, type EventItem } from "@/app/su-kien/data";

type Statement = {
  bind(...values: unknown[]): Statement;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<{ meta: { changes: number } }>;
};

type Database = {
  prepare(sql: string): Statement;
  batch(statements: Statement[]): Promise<unknown>;
};

type Row = {
  id: number;
  type: EventInput["type"];
  slug: string;
  title: string;
  short_title: string;
  date: string;
  details: string;
};

const CREATE_TABLE = `CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL CHECK (type IN ('tournament', 'workshop')),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  short_title TEXT NOT NULL,
  date TEXT NOT NULL,
  details TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`;

export class NoDatabaseError extends Error {}

/** null outside the Workers runtime, e.g. under plain `next start`. */
async function getDatabase(): Promise<Database | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    return (env as unknown as { DB?: Database }).DB ?? null;
  } catch {
    return null;
  }
}

function toColumns({ type, slug, title, shortTitle, date, ...details }: EventInput) {
  return [type, slug, title, shortTitle, date, JSON.stringify(details)];
}

/**
 * Runs a query, creating and seeding the table if it does not exist yet. The
 * seed only ever goes in with the table, so deleted events never come back.
 */
async function query<T>(run: (db: Database) => Promise<T>): Promise<T> {
  const db = await getDatabase();
  if (!db) throw new NoDatabaseError();
  try {
    return await run(db);
  } catch (error) {
    if (!/no such table: events/i.test(String(error))) throw error;
    await db.batch([
      db.prepare(CREATE_TABLE),
      ...seedEvents.map((event) =>
        db
          .prepare(
            "INSERT OR IGNORE INTO events (type, slug, title, short_title, date, details) VALUES (?, ?, ?, ?, ?, ?)",
          )
          .bind(...toColumns(event)),
      ),
    ]);
    return run(db);
  }
}

const newestFirst = (a: EventItem, b: EventItem) => b.date.localeCompare(a.date) || b.id - a.id;

export async function listEvents(): Promise<EventItem[]> {
  try {
    const { results } = await query((db) =>
      db.prepare("SELECT id, type, slug, title, short_title, date, details FROM events").all<Row>(),
    );
    return results
      .map(({ short_title, details, ...row }) => ({
        ...emptyEvent,
        ...(JSON.parse(details) as Partial<EventInput>),
        ...row,
        shortTitle: short_title,
      }))
      .sort(newestFirst);
  } catch (error) {
    if (!(error instanceof NoDatabaseError)) throw error;
    return seedEvents.map((event, index) => ({ ...event, id: index + 1 })).sort(newestFirst);
  }
}

/** For pages: null means the events could not be loaded. */
export async function loadEvents(): Promise<EventItem[] | null> {
  try {
    return await listEvents();
  } catch (error) {
    console.error("Loading events failed:", error);
    return null;
  }
}

export function createEvent(event: EventInput) {
  return query((db) =>
    db
      .prepare("INSERT INTO events (type, slug, title, short_title, date, details) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(...toColumns(event))
      .run(),
  );
}

/** Resolves to false when there is no event with that id. */
export async function updateEvent(id: number, event: EventInput) {
  const { meta } = await query((db) =>
    db
      .prepare(
        "UPDATE events SET type = ?, slug = ?, title = ?, short_title = ?, date = ?, details = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      )
      .bind(...toColumns(event), id)
      .run(),
  );
  return meta.changes > 0;
}

/** Resolves to false when there is no event with that id. */
export async function deleteEvent(id: number) {
  const { meta } = await query((db) => db.prepare("DELETE FROM events WHERE id = ?").bind(id).run());
  return meta.changes > 0;
}

/** Today in Hanoi (UTC+7) as YYYY-MM-DD. */
export function todayInHanoi() {
  return new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
}

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const lines = (value: unknown) => (Array.isArray(value) ? value.map(text).filter(Boolean) : []);
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

function isRealDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date);
}

/** Only site paths and web addresses, so a link can never run script. */
const isSafeUrl = (url: string) => /^\/(?![/\\])/.test(url) || /^https?:\/\//i.test(url);

/** Cleans up a request body, or returns the message to show the admin. */
export function parseEvent(body: unknown): EventInput | string {
  if (!isRecord(body)) return "Dữ liệu gửi lên không hợp lệ.";
  const type = body.type;
  if (type !== "tournament" && type !== "workshop") return "Chọn loại sự kiện: giải đấu hoặc workshop.";

  const title = text(body.title);
  const slug = text(body.slug);
  const date = text(body.date);
  if (!title) return "Nhập tên sự kiện.";
  if (!isRealDate(date)) return "Chọn ngày diễn ra.";
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    return "Đường dẫn chỉ gồm chữ thường không dấu, số và dấu gạch ngang.";
  }

  const coverImage = text(body.coverImage);
  if (coverImage && !isSafeUrl(coverImage) && !coverImage.startsWith("data:image/")) {
    return "Ảnh sự kiện không hợp lệ. Tải ảnh khác lên.";
  }

  const links = (Array.isArray(body.links) ? body.links : [])
    .filter(isRecord)
    .map((link) => ({ text: text(link.text), url: text(link.url) }))
    .filter((link) => link.text || link.url);
  if (links.some((link) => !link.text || !isSafeUrl(link.url))) {
    return "Mỗi liên kết cần có chữ hiển thị và địa chỉ bắt đầu bằng / hoặc https://";
  }

  const results = isRecord(body.results) ? body.results : {};
  const isTournament = type === "tournament";

  return {
    type,
    slug,
    title,
    shortTitle: text(body.shortTitle) || title,
    date,
    time: text(body.time),
    location: text(body.location),
    format: text(body.format),
    participants: text(body.participants),
    coverImage,
    intro: lines(body.intro),
    highlightsText: text(body.highlightsText),
    links,
    results: isTournament
      ? {
          first: text(results.first),
          second: text(results.second),
          third: text(results.third),
          femaleBest: text(results.femaleBest),
        }
      : emptyEvent.results,
    sidePrizes: isTournament ? lines(body.sidePrizes) : [],
    contentsIntro: isTournament ? "" : text(body.contentsIntro),
    contents: isTournament ? [] : lines(body.contents),
    contentsOutro: isTournament ? "" : text(body.contentsOutro),
  };
}
