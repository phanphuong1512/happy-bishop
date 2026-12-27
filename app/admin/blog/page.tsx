"use client";

import { useCallback, useRef, useState, type FormEvent } from "react";
import { Cover } from "@/app/blog/parts";
import type { BlogPost } from "@/app/blog/data";
import { slugify } from "@/lib/slug";
import {
  AdminShell,
  DeleteDialog,
  EditorDialog,
  ImageField,
  ListLoading,
  ListNotice,
  RowActions,
  label,
  useAdminAuth,
  useToast,
} from "../parts";

function getTodayFormatted() {
  const today = new Date();
  const dd = String(today.getDate()).padStart(2, "0");
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const yyyy = today.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

const emptyForm = {
  title: "",
  slug: "",
  date: "",
  summary: "",
  coverImage: "",
  content: "",
  recapLinkText: "",
  recapLinkTargetSlug: "",
};

export default function AdminBlogManagementPage() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [listStatus, setListStatus] = useState<"loading" | "ready" | "error">("loading");
  const [query, setQuery] = useState("");
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [deletingPost, setDeletingPost] = useState<BlogPost | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { toast, showToast } = useToast();
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [savedForm, setSavedForm] = useState(emptyForm);
  const [autoSlug, setAutoSlug] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formErrorMsg, setFormErrorMsg] = useState("");
  const editorRef = useRef<HTMLDialogElement>(null);
  const deleteRef = useRef<HTMLDialogElement>(null);

  const fetchBlogs = useCallback(async () => {
    try {
      const res = await fetch("/api/blogs", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setBlogs(data.data ?? []);
      setListStatus("ready");
    } catch (err) {
      console.error("Lỗi tải bài viết:", err);
      setListStatus("error");
    }
  }, []);

  const authorized = useAdminAuth(fetchBlogs);

  const openEditor = (post: BlogPost | null, form: typeof emptyForm) => {
    setEditingPost(post);
    setAutoSlug(!post);
    setFormData(form);
    setSavedForm(form);
    setFormErrorMsg("");
    editorRef.current?.showModal();
  };

  const openCreate = () => openEditor(null, { ...emptyForm, date: getTodayFormatted() });

  const openEdit = (post: BlogPost) =>
    openEditor(post, {
      title: post.title || "",
      slug: post.slug || "",
      date: post.date || getTodayFormatted(),
      summary: post.summary || "",
      coverImage: post.coverImage || "",
      content: (Array.isArray(post.content) ? post.content.join("\n\n") : post.content) || "",
      recapLinkText: post.recapLink?.text || "",
      recapLinkTargetSlug: post.recapLink?.targetSlug || "",
    });

  const handleTitleChange = (val: string) => {
    setFormData((prev) => {
      const nextSlug = autoSlug ? slugify(val) : prev.slug;
      return { ...prev, title: val, slug: nextSlug };
    });
  };

  const handleDelete = async () => {
    if (!deletingPost) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/blogs/${deletingPost.id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast("Đã xóa bài viết");
      } else {
        showToast(data.message || "Chưa xóa được bài viết.", true);
      }
      fetchBlogs();
    } catch {
      showToast("Không kết nối được máy chủ. Bài viết chưa bị xóa.", true);
    } finally {
      setDeleting(false);
      deleteRef.current?.close();
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!formData.coverImage) {
      setFormErrorMsg("Vui lòng tải lên ảnh bìa cho bài viết!");
      return;
    }

    setSubmitting(true);
    setFormErrorMsg("");

    const paragraphs = formData.content.split(/\n\s*\n/).filter((p) => p.trim() !== "");

    const payload = {
      title: formData.title,
      slug: formData.slug || slugify(formData.title),
      date: formData.date || getTodayFormatted(),
      summary: formData.summary,
      coverImage: formData.coverImage,
      content: paragraphs,
      recapLinkText: formData.recapLinkText,
      recapLinkTargetSlug: formData.recapLinkTargetSlug,
    };

    try {
      const url = editingPost ? `/api/blogs/${editingPost.id}` : "/api/blogs";
      const method = editingPost ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        editorRef.current?.close();
        showToast(editingPost ? "Đã lưu thay đổi" : "Đã đăng bài viết");
        fetchBlogs();
      } else {
        setFormErrorMsg(data.message || "Đã xảy ra lỗi khi lưu bài viết!");
      }
    } catch {
      setFormErrorMsg("Đã xảy ra lỗi kết nối máy chủ!");
    } finally {
      setSubmitting(false);
    }
  };

  const needle = slugify(query);
  const visible = blogs.filter((post) => slugify(post.title).includes(needle) || post.slug.includes(needle));

  return (
    <AdminShell section="blog" authorized={authorized} toast={toast}>
      <main className="wrap pt-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="text-[clamp(2rem,4.4vw,3.25rem)] leading-[1.15] font-bold text-oxblood">Bài viết</h1>
            <p className="mt-2">
              {listStatus === "ready" ? `${blogs.length} bài đã đăng` : "\u00a0"}
            </p>
          </div>
          <button type="button" onClick={openCreate} className="btn focus-ring">
            Viết bài mới
          </button>
        </div>

        <div className="mt-8 max-w-[440px]">
          <label htmlFor="post-search" className={label}>
            Tìm bài viết
          </label>
          <input
            id="post-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Nhập tiêu đề hoặc đường dẫn"
            className="field"
          />
        </div>

        {listStatus === "loading" && <ListLoading text="Đang tải bài viết" />}

        {listStatus === "error" && (
          <ListNotice
            title="Chưa tải được danh sách bài viết"
            text="Kiểm tra kết nối mạng rồi thử lại."
            onRetry={() => {
              setListStatus("loading");
              fetchBlogs();
            }}
          />
        )}

        {listStatus === "ready" && visible.length === 0 && (
          <ListNotice
            title={blogs.length === 0 ? "Chưa có bài viết nào" : "Không có bài nào khớp"}
            text={
              blogs.length === 0
                ? "Bấm “Viết bài mới” để đăng bài đầu tiên."
                : "Thử từ khóa khác hoặc xóa ô tìm kiếm."
            }
          />
        )}

        {listStatus === "ready" && visible.length > 0 && (
          <ul className="mt-8 border-t-2 border-oxblood">
            {visible.map((post) => (
              <li
                key={post.id || post.slug}
                className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-x-5 gap-y-4 border-b border-oxblood/30 py-5 min-[760px]:grid-cols-[150px_minmax(0,1fr)_auto] min-[760px]:gap-x-8"
              >
                <Cover src={post.coverImage} sizes="150px" className="aspect-[4/3] self-start rounded-xl" />
                <div className="min-w-0">
                  <h2 className="text-[1.125rem] leading-snug font-bold text-oxblood min-[760px]:text-[1.25rem]">
                    {post.title}
                  </h2>
                  <p className="mt-1.5 text-[0.9375rem]">{post.date}</p>
                  <p className="mt-0.5 truncate text-[0.9375rem]">/blog/{post.slug}</p>
                </div>
                <RowActions
                  name={`bài ${post.title}`}
                  onEdit={() => openEdit(post)}
                  onDelete={() => {
                    setDeletingPost(post);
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
        title="Xóa bài viết này?"
        confirmText="Xóa bài viết"
        deleting={deleting}
        onConfirm={handleDelete}
      >
        “{deletingPost?.title}” sẽ biến mất khỏi trang Tin tức và không khôi phục được.
      </DeleteDialog>

      <EditorDialog
        ref={editorRef}
        title={editingPost ? "Sửa bài viết" : "Viết bài mới"}
        submitText={editingPost ? "Lưu thay đổi" : "Đăng bài viết"}
        error={formErrorMsg}
        dirty={JSON.stringify(formData) !== JSON.stringify(savedForm)}
        submitting={submitting}
        uploading={uploadingImage}
        onSubmit={handleSubmit}
      >
        <div>
          <label htmlFor="post-title" className={label}>Tiêu đề</label>
          <input
            id="post-title"
            type="text"
            required
            value={formData.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            className="field text-[1.25rem]! font-bold"
          />
        </div>

        <div className="grid gap-6 min-[680px]:grid-cols-[1fr_190px]">
          <div>
            <label htmlFor="post-slug" className={label}>Đường dẫn</label>
            <input
              id="post-slug"
              type="text"
              required
              value={formData.slug}
              onChange={(e) => {
                setAutoSlug(false);
                setFormData({ ...formData, slug: e.target.value });
              }}
              aria-describedby="post-slug-hint"
              className="field"
            />
            <p id="post-slug-hint" className="mt-1.5 text-[0.9375rem]">
              Tự tạo từ tiêu đề nếu bạn không sửa.
            </p>
          </div>
          <div>
            <label htmlFor="post-date" className={label}>Ngày đăng</label>
            <input
              id="post-date"
              type="text"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              placeholder={getTodayFormatted()}
              className="field"
            />
          </div>
        </div>

        <ImageField
          title="Ảnh bìa"
          value={formData.coverImage}
          uploading={uploadingImage}
          setUploading={setUploadingImage}
          onChange={(coverImage) => setFormData((prev) => ({ ...prev, coverImage }))}
          onError={setFormErrorMsg}
        />

        <div>
          <label htmlFor="post-summary" className={label}>Tóm tắt</label>
          <textarea
            id="post-summary"
            required
            rows={3}
            value={formData.summary}
            onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
            className="field"
          />
        </div>

        <div>
          <label htmlFor="post-content" className={label}>Nội dung</label>
          <textarea
            id="post-content"
            required
            rows={12}
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            aria-describedby="post-content-hint"
            className="field font-read! text-[1.125rem]! leading-[1.7]!"
          />
          <p id="post-content-hint" className="mt-1.5 text-[0.9375rem]">
            Để trống một dòng giữa hai đoạn văn.
          </p>
        </div>

        <fieldset className="grid gap-6 min-[680px]:grid-cols-2">
          <legend className="mb-4 font-bold text-oxblood">Bài liên quan (không bắt buộc)</legend>
          <div>
            <label htmlFor="recap-text" className={label}>Chữ hiển thị</label>
            <input
              id="recap-text"
              type="text"
              value={formData.recapLinkText}
              onChange={(e) => setFormData({ ...formData, recapLinkText: e.target.value })}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="recap-slug" className={label}>Chọn bài</label>
            <select
              id="recap-slug"
              value={formData.recapLinkTargetSlug}
              onChange={(e) => {
                const slug = e.target.value;
                const target = blogs.find((post) => post.slug === slug);
                setFormData((prev) => ({
                  ...prev,
                  recapLinkTargetSlug: slug,
                  recapLinkText: slug ? prev.recapLinkText || target?.title || "" : "",
                }));
              }}
              className="field"
            >
              <option value="">Không có</option>
              {formData.recapLinkTargetSlug &&
                !blogs.some((post) => post.slug === formData.recapLinkTargetSlug) && (
                  <option value={formData.recapLinkTargetSlug}>{formData.recapLinkTargetSlug}</option>
                )}
              {blogs
                .filter((post) => post.id !== editingPost?.id)
                .map((post) => (
                  <option key={post.slug} value={post.slug}>
                    {post.title}
                  </option>
                ))}
            </select>
          </div>
        </fieldset>
      </EditorDialog>
    </AdminShell>
  );
}
