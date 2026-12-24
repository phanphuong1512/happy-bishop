"use client";

import Link from "next/link";
import { useCallback, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Plus, X } from "lucide-react";
import { emptyEvent, type EventInput, type EventItem, type EventType } from "@/app/su-kien/data";
import { EventDate } from "@/app/su-kien/parts";
import { slugify } from "@/lib/slug";
import {
  AdminShell,
  DeleteDialog,
  EditorDialog,
  ImageField,
  ListLoading,
  ListNotice,
  RowActions,
  hint,
  label,
  useAdminAuth,
  useToast,
} from "../parts";

/** Lists are edited as plain text: a blank line or a line break per item. */
type Form = Omit<EventInput, "intro" | "sidePrizes" | "contents"> & {
  intro: string;
  sidePrizes: string;
  contents: string;
};

const toForm = (event: EventInput): Form => ({
  type: event.type,
  slug: event.slug,
  title: event.title,
  // Same as the title means it was left empty, so it keeps following the title.
  shortTitle: event.shortTitle === event.title ? "" : event.shortTitle,
  date: event.date,
  time: event.time,
  location: event.location,
  format: event.format,
  participants: event.participants,
  coverImage: event.coverImage,
  highlightsText: event.highlightsText,
  links: event.links,
  results: event.results,
  contentsIntro: event.contentsIntro,
  contentsOutro: event.contentsOutro,
  intro: event.intro.join("\n\n"),
  sidePrizes: event.sidePrizes.join("\n"),
  contents: event.contents.join("\n"),
});

const toInput = (form: Form): EventInput => ({
  ...form,
  slug: form.slug || slugify(form.title),
  intro: form.intro.split(/\n\s*\n/),
  sidePrizes: form.sidePrizes.split("\n"),
  contents: form.contents.split("\n"),
});

const typeText: Record<EventType, string> = { tournament: "Giải đấu", workshop: "Workshop" };
const typePath: Record<EventType, string> = { tournament: "giai-dau", workshop: "workshop" };

const filters = [
  { key: "all", text: "Tất cả" },
  { key: "tournament", text: "Giải đấu" },
  { key: "workshop", text: "Workshop" },
] as const;

const todayInHanoi = () => new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);

function Group({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-oxblood/25 pt-6">
      <legend className="float-left mb-5 w-full text-[1.1875rem] font-bold text-oxblood">
        {title}
        {note && <span className="block text-[0.9375rem] font-normal text-wine">{note}</span>}
      </legend>
      <div className="clear-both space-y-6">{children}</div>
    </fieldset>
  );
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [listStatus, setListStatus] = useState<"loading" | "ready" | "error">("loading");
  const [filter, setFilter] = useState<(typeof filters)[number]["key"]>("all");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<EventItem | null>(null);
  const [deletingEvent, setDeletingEvent] = useState<EventItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState<Form>(() => toForm(emptyEvent));
  const [savedForm, setSavedForm] = useState(form);
  const [autoSlug, setAutoSlug] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const { toast, showToast } = useToast();
  const editorRef = useRef<HTMLDialogElement>(null);
  const deleteRef = useRef<HTMLDialogElement>(null);

  const fetchEvents = useCallback(async () => {
    try {
      const res = await fetch("/api/events", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setEvents((await res.json()).data);
      setListStatus("ready");
    } catch (err) {
      console.error("Lỗi tải sự kiện:", err);
      setListStatus("error");
    }
  }, []);

  const authorized = useAdminAuth(fetchEvents);

  const set = (patch: Partial<Form>) => setForm((prev) => ({ ...prev, ...patch }));

  const openEditor = (event: EventItem | null) => {
    const next = toForm(event ?? { ...emptyEvent, type: filter === "workshop" ? "workshop" : "tournament" });
    setEditing(event);
    setAutoSlug(!event);
    setForm(next);
    setSavedForm(next);
    setError("");
    editorRef.current?.showModal();
  };

  const save = async (submitEvent: FormEvent) => {
    submitEvent.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(editing ? `/api/events/${editing.id}` : "/api/events", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toInput(form)),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        editorRef.current?.close();
        showToast(editing ? "Đã lưu thay đổi" : "Đã đăng sự kiện");
        fetchEvents();
      } else {
        setError(data.message || "Chưa lưu được sự kiện. Thử lại sau ít phút.");
      }
    } catch {
      setError("Không kết nối được máy chủ. Sự kiện chưa được lưu.");
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async () => {
    if (!deletingEvent) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/events/${deletingEvent.id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok && data.success) showToast("Đã xóa sự kiện");
      else showToast(data.message || "Chưa xóa được sự kiện.", true);
      fetchEvents();
    } catch {
      showToast("Không kết nối được máy chủ. Sự kiện chưa bị xóa.", true);
    } finally {
      setDeleting(false);
      deleteRef.current?.close();
    }
  };

  const today = todayInHanoi();
  const needle = slugify(query);
  const visible = events.filter(
    (event) =>
      (filter === "all" || event.type === filter) &&
      (slugify(`${event.title} ${event.shortTitle} ${event.location}`).includes(needle) ||
        event.slug.includes(needle)),
  );

  const textField = (
    key: "time" | "location" | "format" | "participants",
    text: string,
    placeholder: string,
  ) => (
    <div>
      <label htmlFor={`event-${key}`} className={label}>{text}</label>
      <input
        id={`event-${key}`}
        type="text"
        value={form[key]}
        onChange={(e) => set({ [key]: e.target.value })}
        placeholder={placeholder}
        className="field"
      />
    </div>
  );

  const textArea = (
    key: "intro" | "highlightsText" | "sidePrizes" | "contentsIntro" | "contents" | "contentsOutro",
    text: string,
    rows: number,
    note?: string,
  ) => (
    <div>
      <label htmlFor={`event-${key}`} className={label}>{text}</label>
      <textarea
        id={`event-${key}`}
        rows={rows}
        value={form[key]}
        onChange={(e) => set({ [key]: e.target.value })}
        aria-describedby={note ? `event-${key}-hint` : undefined}
        className="field leading-[1.6]!"
      />
      {note && <p id={`event-${key}-hint`} className={hint}>{note}</p>}
    </div>
  );

  const resultField = (key: keyof Form["results"], text: string) => (
    <div>
      <label htmlFor={`event-${key}`} className={label}>{text}</label>
      <input
        id={`event-${key}`}
        type="text"
        value={form.results[key]}
        onChange={(e) => set({ results: { ...form.results, [key]: e.target.value } })}
        className="field"
      />
    </div>
  );

  const setLink = (index: number, patch: Partial<Form["links"][number]>) =>
    set({ links: form.links.map((link, i) => (i === index ? { ...link, ...patch } : link)) });

  return (
    <AdminShell section="events" authorized={authorized} toast={toast}>
      <main className="wrap pt-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="text-[clamp(2rem,4.4vw,3.25rem)] leading-[1.15] font-bold text-oxblood">Sự kiện</h1>
            <p className="mt-2">
              {listStatus === "ready"
                ? `${events.filter(({ type }) => type === "tournament").length} giải đấu, ${
                    events.filter(({ type }) => type === "workshop").length
                  } workshop`
                : "\u00a0"}
            </p>
          </div>
          <button type="button" onClick={() => openEditor(null)} className="btn focus-ring">
            Thêm sự kiện
          </button>
        </div>

        <div className="mt-8 flex flex-wrap items-end gap-x-8 gap-y-5">
          <div className="w-full max-w-[440px]">
            <label htmlFor="event-search" className={label}>Tìm sự kiện</label>
            <input
              id="event-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nhập tên hoặc địa điểm"
              className="field"
            />
          </div>
          <div role="group" aria-label="Lọc theo loại" className="flex flex-wrap gap-1 rounded-full bg-blush p-1">
            {filters.map(({ key, text }) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
                className="focus-ring cursor-pointer rounded-full px-5 font-medium hover:bg-cream aria-pressed:bg-oxblood aria-pressed:text-cream max-[400px]:px-3.5"
              >
                {text}
              </button>
            ))}
          </div>
        </div>

        {listStatus === "loading" && <ListLoading text="Đang tải sự kiện" />}

        {listStatus === "error" && (
          <ListNotice
            title="Chưa tải được danh sách sự kiện"
            text="Kiểm tra kết nối mạng rồi thử lại."
            onRetry={() => {
              setListStatus("loading");
              fetchEvents();
            }}
          />
        )}

        {listStatus === "ready" && visible.length === 0 && (
          <ListNotice
            title={events.length === 0 ? "Chưa có sự kiện nào" : "Không có sự kiện nào khớp"}
            text={
              events.length === 0
                ? "Bấm “Thêm sự kiện” để đăng sự kiện đầu tiên."
                : "Thử từ khóa khác hoặc chọn “Tất cả”."
            }
          />
        )}

        {listStatus === "ready" && visible.length > 0 && (
          <ul className="mt-8 border-t-2 border-oxblood">
            {visible.map((event) => (
              <li
                key={event.id}
                className="grid grid-cols-[84px_minmax(0,1fr)] items-center gap-x-5 gap-y-4 border-b border-oxblood/30 py-6 min-[760px]:grid-cols-[130px_minmax(0,1fr)_auto] min-[760px]:gap-x-8"
              >
                <EventDate
                  date={event.date}
                  className="self-start text-[1.625rem] text-ruby min-[760px]:text-[2.25rem]"
                />
                <div className="min-w-0">
                  <p className="flex flex-wrap gap-2 text-[0.9375rem] leading-snug font-medium">
                    <span
                      className={`rounded-full px-3 py-0.5 ${
                        event.type === "tournament" ? "bg-blush text-oxblood" : "bg-rose text-wine"
                      }`}
                    >
                      {typeText[event.type]}
                    </span>
                    {event.date >= today && (
                      <span className="rounded-full bg-ruby px-3 py-0.5 text-cream">Sắp diễn ra</span>
                    )}
                  </p>
                  <h2 className="mt-2 text-[1.125rem] leading-snug font-bold text-oxblood min-[760px]:text-[1.25rem]">
                    <Link
                      href={`/su-kien/${typePath[event.type]}#${event.slug}`}
                      target="_blank"
                      className="focus-ring inline-block rounded-sm py-1 decoration-coral decoration-2 underline-offset-4 hover:underline"
                    >
                      {event.shortTitle}
                    </Link>
                  </h2>
                  {event.location && <p className="mt-1 text-[0.9375rem]">{event.location}</p>}
                  {event.results.first && (
                    <p className="mt-0.5 text-[0.9375rem]">Vô địch: {event.results.first}</p>
                  )}
                </div>
                <RowActions
                  name={`sự kiện ${event.shortTitle}`}
                  onEdit={() => openEditor(event)}
                  onDelete={() => {
                    setDeletingEvent(event);
                    deleteRef.current?.showModal();
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </main>

      <DeleteDialog
        ref={deleteRef}
        title="Xóa sự kiện này?"
        confirmText="Xóa sự kiện"
        deleting={deleting}
        onConfirm={remove}
      >
        “{deletingEvent?.title}” sẽ biến mất khỏi trang Sự kiện và không khôi phục được.
      </DeleteDialog>

      <EditorDialog
        ref={editorRef}
        title={editing ? "Sửa sự kiện" : "Thêm sự kiện"}
        submitText={editing ? "Lưu thay đổi" : "Đăng sự kiện"}
        error={error}
        dirty={JSON.stringify(form) !== JSON.stringify(savedForm)}
        submitting={submitting}
        uploading={uploading}
        onSubmit={save}
      >
        <fieldset>
          <legend className={label}>Loại sự kiện</legend>
          <div className="grid grid-cols-2 gap-3">
            {(["tournament", "workshop"] as const).map((type) => (
              <label
                key={type}
                className="flex min-h-[52px] cursor-pointer items-center justify-center rounded-2xl border-2 border-[#b98080] bg-[#fffdf8] px-4 font-medium has-checked:border-oxblood has-checked:bg-oxblood has-checked:text-cream has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ruby"
              >
                <input
                  type="radio"
                  name="event-type"
                  checked={form.type === type}
                  onChange={() => set({ type })}
                  className="sr-only"
                />
                {typeText[type]}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="event-title" className={label}>Tên sự kiện</label>
          <input
            id="event-title"
            type="text"
            required
            value={form.title}
            onChange={(e) =>
              set({ title: e.target.value, ...(autoSlug ? { slug: slugify(e.target.value) } : {}) })
            }
            className="field text-[1.25rem]! font-bold"
          />
        </div>

        <div className="grid gap-6 min-[680px]:grid-cols-[1fr_210px]">
          <div>
            <label htmlFor="event-short" className={label}>Tên ngắn</label>
            <input
              id="event-short"
              type="text"
              value={form.shortTitle}
              onChange={(e) => set({ shortTitle: e.target.value })}
              aria-describedby="event-short-hint"
              className="field"
            />
            <p id="event-short-hint" className={hint}>Hiện trong danh sách. Để trống thì dùng tên đầy đủ.</p>
          </div>
          <div>
            <label htmlFor="event-date" className={label}>Ngày diễn ra</label>
            <input
              id="event-date"
              type="date"
              required
              value={form.date}
              onChange={(e) => set({ date: e.target.value })}
              className="field"
            />
          </div>
        </div>

        <div>
          <label htmlFor="event-slug" className={label}>Đường dẫn</label>
          <input
            id="event-slug"
            type="text"
            value={form.slug}
            onChange={(e) => {
              setAutoSlug(false);
              set({ slug: e.target.value });
            }}
            aria-describedby="event-slug-hint"
            className="field"
          />
          <p id="event-slug-hint" className={hint}>
            Tự tạo từ tên nếu bạn không sửa. Đổi đường dẫn sẽ làm hỏng link đã chia sẻ.
          </p>
        </div>

        <Group title="Thông tin chung" note="Ô nào để trống sẽ không hiện trên web.">
          <div className="grid gap-6 min-[680px]:grid-cols-2">
            {textField("time", "Thời gian", "19h30, thứ Tư 14/01/2026")}
            {textField("location", "Địa điểm", "Urban Station Coffee")}
            {textField("format", form.type === "tournament" ? "Thể thức" : "Hình thức", "")}
            {textField("participants", "Số người tham gia", "24 kỳ thủ")}
          </div>
          <ImageField
            title="Ảnh sự kiện"
            value={form.coverImage}
            uploading={uploading}
            setUploading={setUploading}
            onChange={(coverImage) => set({ coverImage })}
            onError={setError}
            onRemove={() => set({ coverImage: "" })}
          />
        </Group>

        {form.type === "tournament" ? (
          <Group title="Kết quả" note="Điền sau khi giải kết thúc.">
            <div className="grid gap-6 min-[680px]:grid-cols-2">
              {resultField("first", "Vô địch")}
              {resultField("second", "Hạng nhì")}
              {resultField("third", "Hạng ba")}
              {resultField("femaleBest", "Kỳ thủ nữ xuất sắc nhất")}
            </div>
            {textArea("sidePrizes", "Giải phụ", 3, "Mỗi dòng một giải.")}
          </Group>
        ) : (
          <Group title="Nội dung workshop">
            {textArea("contentsIntro", "Lời dẫn", 3)}
            {textArea("contents", "Các nội dung chính", 5, "Mỗi dòng một ý.")}
            {textArea("contentsOutro", "Lời kết", 3)}
          </Group>
        )}

        <Group title="Bài tường thuật">
          {textArea("intro", "Giới thiệu", 8, "Để trống một dòng giữa hai đoạn văn.")}
          {textArea("highlightsText", "Khoảnh khắc đáng nhớ", 4)}
        </Group>

        <Group title="Liên kết" note="Ví dụ bài tin tức hoặc form đăng ký.">
          {form.links.map((link, index) => (
            <div key={index} className="grid grid-cols-[minmax(0,1fr)_44px] items-end gap-3 min-[680px]:grid-cols-[1fr_1fr_44px]">
              <div>
                <label htmlFor={`link-text-${index}`} className={label}>Chữ hiển thị</label>
                <input
                  id={`link-text-${index}`}
                  type="text"
                  value={link.text}
                  onChange={(e) => setLink(index, { text: e.target.value })}
                  className="field"
                />
              </div>
              <div className="max-[679px]:col-start-1">
                <label htmlFor={`link-url-${index}`} className={label}>Địa chỉ</label>
                <input
                  id={`link-url-${index}`}
                  type="text"
                  value={link.url}
                  onChange={(e) => setLink(index, { url: e.target.value })}
                  placeholder="/blog/… hoặc https://…"
                  className="field"
                />
              </div>
              <button
                type="button"
                onClick={() => set({ links: form.links.filter((_, i) => i !== index) })}
                aria-label={`Bỏ liên kết ${link.text || index + 1}`}
                className="focus-ring flex size-11 cursor-pointer items-center justify-center rounded-full hover:bg-blush max-[679px]:col-start-2 max-[679px]:row-start-2"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => set({ links: [...form.links, { text: "", url: "" }] })}
            className="btn btn-quiet btn-small focus-ring"
          >
            <Plus className="size-4" aria-hidden="true" /> Thêm liên kết
          </button>
        </Group>
      </EditorDialog>
    </AdminShell>
  );
}
