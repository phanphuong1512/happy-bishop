"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { AlertCircle, CheckCircle2, Pencil, Trash2, Upload, X } from "lucide-react";
import { Cover } from "@/app/blog/parts";
import { LogoLoader } from "@/components/site/page-loader";
import { assets } from "@/components/site/shared";

export const label = "mb-2 block font-medium";
export const hint = "mt-1.5 text-[0.9375rem]";

const sections = [
  { key: "blog", text: "Bài viết", href: "/admin/blog", site: "/blog", siteText: "Xem trang Tin tức" },
  { key: "events", text: "Sự kiện", href: "/admin/su-kien", site: "/su-kien", siteText: "Xem trang Sự kiện" },
] as const;

/** Sends visitors without a session to the login page; `onReady` must be stable. */
export function useAdminAuth(onReady: () => void) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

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
        onReady();
      })
      .catch(() => {
        if (!cancelled) router.push("/admin/login");
      });
    return () => {
      cancelled = true;
    };
  }, [router, onReady]);

  return authorized;
}

type Toast = { text: string; isError: boolean };

export function useToast() {
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const showToast = useCallback((text: string, isError = false) => {
    window.clearTimeout(timer.current);
    setToast({ text, isError });
    timer.current = window.setTimeout(() => setToast(null), 4000);
  }, []);

  return { toast, showToast };
}

export function AdminShell({
  section,
  authorized,
  toast,
  children,
}: {
  section: (typeof sections)[number]["key"];
  authorized: boolean;
  toast: Toast | null;
  children: ReactNode;
}) {
  const router = useRouter();
  const current = sections.find(({ key }) => key === section)!;

  if (!authorized) {
    return (
      <main className="flex min-h-screen items-center justify-center font-display">
        <LogoLoader />
        <p role="status" className="sr-only">
          Đang kiểm tra quyền truy cập
        </p>
      </main>
    );
  }

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  };

  return (
    <div className="min-h-screen pb-24 font-display text-wine">
      <div aria-live="polite" className="fixed right-4 bottom-4 z-50 max-w-[calc(100vw-2rem)]">
        {toast && (
          <p
            className={`flex items-center gap-3 rounded-2xl px-5 py-4 font-medium text-white shadow-[0_16px_36px_rgba(60,5,10,0.35)] ${
              toast.isError ? "bg-[#a01530]" : "bg-[#1f6b45]"
            }`}
          >
            {toast.isError ? (
              <AlertCircle className="size-5 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
            )}
            {toast.text}
          </p>
        )}
      </div>

      <header className="on-dark bg-oxblood text-cream">
        <div className="wrap flex flex-wrap items-end justify-between gap-x-8 pt-3">
          <div className="flex items-center gap-4 pb-3">
            <Image src={assets.logo} alt="" width={90} height={106} className="w-10" />
            <span className="text-[1.125rem] font-bold">Quản trị Happy Bishops</span>
          </div>
          <nav aria-label="Mục quản trị" className="flex gap-1 max-[899px]:order-3 max-[899px]:w-full">
            {sections.map(({ key, text, href }) => (
              <Link
                key={key}
                href={href}
                aria-current={key === section ? "page" : undefined}
                className="focus-ring inline-flex min-h-[48px] items-center justify-center rounded-t-2xl px-7 font-medium hover:bg-wine aria-[current=page]:bg-cream aria-[current=page]:font-bold aria-[current=page]:text-oxblood max-[899px]:flex-1"
              >
                {text}
              </Link>
            ))}
          </nav>
          <div className="flex flex-wrap items-center gap-x-6 pb-3">
            <Link
              href={current.site}
              target="_blank"
              className="focus-ring inline-flex min-h-[44px] items-center rounded-sm font-medium underline-offset-4 hover:underline"
            >
              {current.siteText}
            </Link>
            <button
              type="button"
              onClick={logout}
              className="focus-ring cursor-pointer rounded-sm font-medium underline-offset-4 hover:underline"
            >
              Đăng xuất
            </button>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}

export function ListLoading({ text }: { text: string }) {
  return (
    <div role="status" className="mt-8 space-y-4">
      <span className="sr-only">{text}</span>
      {[0, 1, 2].map((n) => (
        <div key={n} className="skeleton h-28" />
      ))}
    </div>
  );
}

export function ListNotice({
  title,
  text,
  onRetry,
}: {
  title: string;
  text: string;
  onRetry?: () => void;
}) {
  return (
    <div role={onRetry ? "alert" : undefined} className="mt-8 rounded-3xl bg-blush p-10">
      <h2 className="text-[1.375rem] font-bold text-oxblood">{title}</h2>
      <p className="mt-2">{text}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn focus-ring mt-6">
          Tải lại
        </button>
      )}
    </div>
  );
}

export function RowActions({
  name,
  onEdit,
  onDelete,
}: {
  name: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-2 max-[759px]:col-start-2">
      <button type="button" onClick={onEdit} aria-label={`Sửa ${name}`} className="btn btn-quiet btn-small focus-ring">
        <Pencil className="size-4" aria-hidden="true" /> Sửa
      </button>
      <button
        type="button"
        onClick={onDelete}
        aria-label={`Xóa ${name}`}
        className="focus-ring inline-flex cursor-pointer items-center gap-2 rounded-full px-4 text-[0.9375rem] font-medium text-[#a01530] hover:bg-[#ffdcd9]"
      >
        <Trash2 className="size-4" aria-hidden="true" /> Xóa
      </button>
    </div>
  );
}

export function DeleteDialog({
  ref,
  title,
  confirmText,
  deleting,
  onConfirm,
  children,
}: {
  ref: RefObject<HTMLDialogElement | null>;
  title: string;
  confirmText: string;
  deleting: boolean;
  onConfirm: () => void;
  children: ReactNode;
}) {
  return (
    <dialog ref={ref} aria-labelledby="delete-title" className="panel w-[calc(100%-2rem)] max-w-[480px] font-display">
      <div className="p-8">
        <h2 id="delete-title" className="text-[1.5rem] leading-snug font-bold text-oxblood">
          {title}
        </h2>
        <p className="mt-3 leading-relaxed">{children}</p>
        <div className="mt-8 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={() => ref.current?.close()} className="btn btn-quiet btn-small focus-ring">
            Giữ lại
          </button>
          <button type="button" onClick={onConfirm} disabled={deleting} className="btn btn-small focus-ring">
            {deleting ? "Đang xóa" : confirmText}
          </button>
        </div>
      </div>
    </dialog>
  );
}

export function EditorDialog({
  ref,
  title,
  submitText,
  error,
  dirty,
  submitting,
  uploading,
  onSubmit,
  children,
}: {
  ref: RefObject<HTMLDialogElement | null>;
  title: string;
  submitText: string;
  error: string;
  /** Closing asks first when there are unsaved changes. */
  dirty: boolean;
  submitting: boolean;
  uploading: boolean;
  onSubmit: (event: FormEvent) => void;
  children: ReactNode;
}) {
  const close = () => {
    if (!dirty || window.confirm("Bỏ các thay đổi chưa lưu?")) ref.current?.close();
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby="editor-title"
      onCancel={(event) => {
        // A dismissed file picker fires its own cancel event, which bubbles here.
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        close();
      }}
      className="panel max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-[860px] font-display"
    >
      <form onSubmit={onSubmit} className="flex max-h-[92dvh] flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-oxblood/25 py-4 pr-4 pl-6 min-[680px]:pl-9">
          <h2 id="editor-title" className="text-[1.5rem] leading-snug font-bold text-oxblood">
            {title}
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Đóng"
            className="focus-ring flex size-11 cursor-pointer items-center justify-center rounded-full hover:bg-blush"
          >
            <X className="size-6" aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-6 py-7 min-[680px]:px-9">{children}</div>

        <div className="border-t border-oxblood/25 px-6 pt-4 pb-6 min-[680px]:px-9">
          {error && (
            <p role="alert" className="mb-4 rounded-xl bg-[#ffdcd9] px-4 py-3 font-medium text-[#7d1020]">
              {error}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-3">
            <button type="button" onClick={close} className="btn btn-quiet btn-small focus-ring">
              Hủy
            </button>
            <button type="submit" disabled={submitting || uploading} className="btn btn-small focus-ring">
              {submitting ? "Đang lưu" : submitText}
            </button>
          </div>
        </div>
      </form>
    </dialog>
  );
}

/** Phone photos run to 8 MB; 2000px WebP looks the same on the site at a fraction of that. */
async function shrinkPhoto(file: File): Promise<File> {
  if (file.type === "image/gif") return file;
  try {
    const photo = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, 2000 / Math.max(photo.width, photo.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(photo.width * scale);
    canvas.height = Math.round(photo.height * scale);
    canvas.getContext("2d")!.drawImage(photo, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/webp", 0.85));
    return blob && blob.size < file.size ? new File([blob], "photo", { type: blob.type }) : file;
  } catch {
    return file;
  }
}

export function ImageField({
  title,
  value,
  uploading,
  setUploading,
  onChange,
  onError,
  onRemove,
}: {
  title: string;
  value: string;
  uploading: boolean;
  setUploading: (uploading: boolean) => void;
  onChange: (url: string) => void;
  onError: (message: string) => void;
  /** Leave out when the image is required. */
  onRemove?: () => void;
}) {
  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    setUploading(true);
    const body = new FormData();
    try {
      body.append("file", await shrinkPhoto(file));
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = await res.json();
      if (res.ok && data.success && data.url) {
        onChange(data.url);
        onError("");
      } else {
        onError(data.message || "Chưa tải được ảnh. Thử lại hoặc chọn ảnh khác.");
      }
    } catch {
      onError("Không kết nối được máy chủ. Ảnh chưa được tải lên.");
    } finally {
      input.value = "";
      setUploading(false);
    }
  };

  const fileInput = (
    <input
      type="file"
      accept="image/png,image/jpeg,image/webp,image/gif"
      disabled={uploading}
      onChange={upload}
      className="sr-only"
    />
  );
  const pill =
    "inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-cream px-5 font-medium text-oxblood shadow-md";

  return (
    <div>
      <p className={label}>{title}</p>
      {value ? (
        <div className="relative">
          <Cover src={value} sizes="800px" className="aspect-[2/1] rounded-2xl" />
          <div className="absolute right-3 bottom-3 flex flex-wrap justify-end gap-2">
            {onRemove && (
              <button type="button" onClick={onRemove} className={`${pill} focus-ring`}>
                <Trash2 className="size-4" aria-hidden="true" /> Bỏ ảnh
              </button>
            )}
            <label className={`${pill} focus-within:outline-3 focus-within:outline-ruby`}>
              <Upload className="size-4" aria-hidden="true" />
              {uploading ? "Đang tải ảnh" : "Đổi ảnh"}
              {fileInput}
            </label>
          </div>
        </div>
      ) : (
        <label className="flex min-h-[170px] cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-[#b98080] bg-[#fffdf8] p-6 text-center focus-within:outline-3 focus-within:outline-ruby hover:bg-blush">
          <Upload className="mb-2 size-7 text-oxblood" aria-hidden="true" />
          <span className="font-bold text-oxblood">{uploading ? "Đang tải ảnh" : "Chọn ảnh từ máy"}</span>
          <span className="text-[0.9375rem]">PNG, JPG, WEBP hoặc GIF</span>
          {fileInput}
        </label>
      )}
    </div>
  );
}
