"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Pencil, Trash2, Upload, X } from "lucide-react";
import { assets } from "@/components/site/shared";
import { Cover } from "@/app/blog/parts";
import type { BlogPost } from "@/app/blog/data";

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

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
  const router = useRouter();
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [listStatus, setListStatus] = useState<"loading" | "ready" | "error">("loading");
  const [authorized, setAuthorized] = useState(false);
  const [query, setQuery] = useState("");
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [deletingPost, setDeletingPost] = useState<BlogPost | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ text: string; isError?: boolean } | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [autoSlug, setAutoSlug] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formErrorMsg, setFormErrorMsg] = useState("");
  const editorRef = useRef<HTMLDialogElement>(null);
  const deleteRef = useRef<HTMLDialogElement>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const showToast = (text: string, isError = false) => {
    window.clearTimeout(toastTimer.current);
    setToastMsg({ text, isError });
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 4000);
  };

  const fetchBlogs = useCallback(async () => {
    try {
      const res = await fetch("/api/blogs");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setBlogs(data.data ?? []);
      setListStatus("ready");
    } catch (err) {
      console.error("Lỗi tải bài viết:", err);
      setListStatus("error");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/check-auth")
      .then((res) => {
        if (cancelled) return;
        if (!res.ok) {
          router.push("/admin/login");
          return;
        }
        setAuthorized(true);
        fetchBlogs();
      })
      .catch(() => {
        if (!cancelled) router.push("/admin/login");
      });
    return () => {
      cancelled = true;
    };
  }, [router, fetchBlogs]);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  };

  const openCreate = () => {
    setEditingPost(null);
    setAutoSlug(true);
    setFormData({ ...emptyForm, date: getTodayFormatted() });
    setFormErrorMsg("");
    editorRef.current?.showModal();
  };

  const openEdit = (post: BlogPost) => {
    setEditingPost(post);
    setAutoSlug(false);
    setFormData({
      title: post.title || "",
      slug: post.slug || "",
      date: post.date || getTodayFormatted(),
      summary: post.summary || "",
      coverImage: post.coverImage || "",
      content: (Array.isArray(post.content) ? post.content.join("\n\n") : post.content) || "",
      recapLinkText: post.recapLink?.text || "",
      recapLinkTargetSlug: post.recapLink?.targetSlug || "",
    });
    setFormErrorMsg("");
    editorRef.current?.showModal();
  };

  const handleTitleChange = (val: string) => {
    setFormData((prev) => {
      const nextSlug = autoSlug ? slugify(val) : prev.slug;
      return { ...prev, title: val, slug: nextSlug };
    });
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    const body = new FormData();
    body.append("file", file);

    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body,
      });

      const data = await res.json();
      if (res.ok && data.success && data.url) {
        setFormData((prev) => ({ ...prev, coverImage: data.url }));
        setFormErrorMsg("");
      } else {
        setFormErrorMsg(data.message || "Chưa tải được ảnh. Thử lại hoặc chọn ảnh khác.");
      }
    } catch {
      setFormErrorMsg("Không kết nối được máy chủ. Ảnh chưa được tải lên.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingPost) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/blogs/${deletingPost.id || deletingPost.slug}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast("Đã xóa bài viết");
        fetchBlogs();
      } else {
        showToast(data.message || "Chưa xóa được bài viết.", true);
      }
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

    const paragraphs = formData.content.split("\n\n").filter((p) => p.trim() !== "");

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

  if (!authorized) {
    return (
      <main className="flex min-h-screen items-center justify-center font-display">
        <p role="status" className="text-[1.125rem] font-medium">
          Đang kiểm tra quyền truy cập
        </p>
      </main>
    );
  }

  const needle = slugify(query);
  const visible = blogs.filter((post) => slugify(post.title).includes(needle) || post.slug.includes(needle));
  const label = "mb-2 block font-medium";

  const imageInput = (
    <input
      type="file"
      accept="image/png,image/jpeg,image/webp,image/gif"
      disabled={uploadingImage}
      onChange={handleImageUpload}
      className="sr-only"
    />
  );

  return (
    <div className="min-h-screen pb-24 font-display text-wine">
      <div aria-live="polite" className="fixed right-4 bottom-4 z-50 max-w-[calc(100vw-2rem)]">
        {toastMsg && (
          <p
            className={`flex items-center gap-3 rounded-2xl px-5 py-4 font-medium text-white shadow-[0_16px_36px_rgba(60,5,10,0.35)] ${
              toastMsg.isError ? "bg-[#a01530]" : "bg-[#1f6b45]"
            }`}
          >
            {toastMsg.isError ? (
              <AlertCircle className="size-5 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
            )}
            {toastMsg.text}
          </p>
        )}
      </div>

      <header className="on-dark bg-oxblood text-cream">
        <div className="wrap flex min-h-[76px] flex-wrap items-center justify-between gap-x-8 gap-y-1 py-2">
          <div className="flex items-center gap-4">
            <Image src={assets.logo} alt="" width={90} height={106} className="w-10" />
            <span className="text-[1.125rem] font-bold">Quản trị Happy Bishops</span>
          </div>
          <div className="flex items-center gap-6">
            <Link
              href="/blog"
              target="_blank"
              className="focus-ring inline-flex min-h-[44px] items-center rounded-sm font-medium underline-offset-4 hover:underline"
            >
              Xem trang Tin tức
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="focus-ring cursor-pointer rounded-sm font-medium underline-offset-4 hover:underline"
            >
              Đăng xuất
            </button>
          </div>
        </div>
      </header>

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

        {listStatus === "loading" && (
          <div role="status" className="mt-8 space-y-4">
            <span className="sr-only">Đang tải bài viết</span>
            {[0, 1, 2].map((n) => (
              <div key={n} className="skeleton h-28" />
            ))}
          </div>
        )}

        {listStatus === "error" && (
          <div role="alert" className="mt-8 rounded-3xl bg-blush p-10">
            <h2 className="text-[1.375rem] font-bold text-oxblood">Chưa tải được danh sách bài viết</h2>
            <p className="mt-2">Kiểm tra kết nối mạng rồi thử lại.</p>
            <button
              type="button"
              onClick={() => {
                setListStatus("loading");
                fetchBlogs();
              }}
              className="btn focus-ring mt-6"
            >
              Tải lại
            </button>
          </div>
        )}

        {listStatus === "ready" && visible.length === 0 && (
          <div className="mt-8 rounded-3xl bg-blush p-10">
            <h2 className="text-[1.375rem] font-bold text-oxblood">
              {blogs.length === 0 ? "Chưa có bài viết nào" : "Không có bài nào khớp"}
            </h2>
            <p className="mt-2">
              {blogs.length === 0
                ? "Bấm “Viết bài mới” để đăng bài đầu tiên."
                : "Thử từ khóa khác hoặc xóa ô tìm kiếm."}
            </p>
          </div>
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
                <div className="flex flex-wrap gap-x-3 gap-y-2 max-[759px]:col-start-2">
                  <button
                    type="button"
                    onClick={() => openEdit(post)}
                    aria-label={`Sửa bài ${post.title}`}
                    className="btn btn-quiet btn-small focus-ring"
                  >
                    <Pencil className="size-4" aria-hidden="true" /> Sửa
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDeletingPost(post);
                      deleteRef.current?.showModal();
                    }}
                    aria-label={`Xóa bài ${post.title}`}
                    className="focus-ring inline-flex cursor-pointer items-center gap-2 rounded-full px-4 text-[0.9375rem] font-medium text-[#a01530] hover:bg-[#ffdcd9]"
                  >
                    <Trash2 className="size-4" aria-hidden="true" /> Xóa
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>

      <dialog ref={deleteRef} aria-labelledby="delete-title" className="panel w-[calc(100%-2rem)] max-w-[480px] font-display">
        <div className="p-8">
          <h2 id="delete-title" className="text-[1.5rem] leading-snug font-bold text-oxblood">
            Xóa bài viết này?
          </h2>
          <p className="mt-3 leading-relaxed">
            “{deletingPost?.title}” sẽ biến mất khỏi trang Tin tức và không khôi phục được.
          </p>
          <div className="mt-8 flex flex-wrap justify-end gap-3">
            <button type="button" onClick={() => deleteRef.current?.close()} className="btn btn-quiet btn-small focus-ring">
              Giữ lại
            </button>
            <button type="button" onClick={handleDelete} disabled={deleting} className="btn btn-small focus-ring">
              {deleting ? "Đang xóa" : "Xóa bài viết"}
            </button>
          </div>
        </div>
      </dialog>

      <dialog
        ref={editorRef}
        aria-labelledby="editor-title"
        className="panel max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-[860px] font-display"
      >
        <form onSubmit={handleSubmit} className="flex max-h-[92dvh] flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-oxblood/25 py-4 pr-4 pl-6 min-[680px]:pl-9">
            <h2 id="editor-title" className="text-[1.5rem] leading-snug font-bold text-oxblood">
              {editingPost ? "Sửa bài viết" : "Viết bài mới"}
            </h2>
            <button
              type="button"
              onClick={() => editorRef.current?.close()}
              aria-label="Đóng"
              className="focus-ring flex size-11 cursor-pointer items-center justify-center rounded-full hover:bg-blush"
            >
              <X className="size-6" aria-hidden="true" />
            </button>
          </div>

          <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-6 py-7 min-[680px]:px-9">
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

            <div>
              <p className={label}>Ảnh bìa</p>
              {formData.coverImage ? (
                <div className="relative">
                  <Cover src={formData.coverImage} sizes="800px" className="aspect-[2/1] rounded-2xl" />
                  <label className="absolute right-3 bottom-3 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-cream px-5 font-medium text-oxblood shadow-md focus-within:outline-3 focus-within:outline-ruby">
                    <Upload className="size-4" aria-hidden="true" />
                    {uploadingImage ? "Đang tải ảnh" : "Đổi ảnh"}
                    {imageInput}
                  </label>
                </div>
              ) : (
                <label className="flex min-h-[170px] cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-[#b98080] bg-[#fffdf8] p-6 text-center focus-within:outline-3 focus-within:outline-ruby hover:bg-blush">
                  <Upload className="mb-2 size-7 text-oxblood" aria-hidden="true" />
                  <span className="font-bold text-oxblood">
                    {uploadingImage ? "Đang tải ảnh" : "Chọn ảnh từ máy"}
                  </span>
                  <span className="text-[0.9375rem]">PNG, JPG, WEBP hoặc GIF</span>
                  {imageInput}
                </label>
              )}
            </div>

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
          </div>

          <div className="border-t border-oxblood/25 px-6 pt-4 pb-6 min-[680px]:px-9">
            {formErrorMsg && (
              <p role="alert" className="mb-4 rounded-xl bg-[#ffdcd9] px-4 py-3 font-medium text-[#7d1020]">
                {formErrorMsg}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-3">
              <button type="button" onClick={() => editorRef.current?.close()} className="btn btn-quiet btn-small focus-ring">
                Hủy
              </button>
              <button type="submit" disabled={submitting || uploadingImage} className="btn btn-small focus-ring">
                {submitting ? "Đang lưu" : editingPost ? "Lưu thay đổi" : "Đăng bài viết"}
              </button>
            </div>
          </div>
        </form>
      </dialog>
    </div>
  );
}
