"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { assets } from "@/components/site/shared";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        router.push("/admin/blog");
        return;
      }
      setErrorMsg(data.message || "Tài khoản hoặc mật khẩu không đúng.");
    } catch {
      setErrorMsg("Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.");
    }
    setLoading(false);
  };

  return (
    <main className="grid min-h-screen font-display text-wine min-[900px]:grid-cols-[1fr_1.1fr]">
      <div className="relative overflow-hidden bg-oxblood max-[899px]:h-[200px]" aria-hidden="true">
        <div className="absolute inset-x-0 bottom-[22%] max-[899px]:bottom-6 max-[899px]:scale-50 max-[899px]:[transform-origin:50%_100%]">
          <div className="hero-floor checker" />
        </div>
        <div className="absolute bottom-[21%] left-1/2 -translate-x-1/2 max-[899px]:bottom-5">
          <div className="absolute bottom-0 left-1/2 h-[50px] w-[200px] -translate-x-1/2 rounded-[50%] bg-wine/50 blur-[16px] max-[899px]:h-[20px] max-[899px]:w-[80px] max-[899px]:blur-[7px]" />
          <Image
            src={assets.bishop}
            alt=""
            width={300}
            height={400}
            priority
            className="piece-bishop relative h-[430px]! w-auto max-w-none! drop-shadow-[0_18px_14px_rgba(60,5,10,0.45)] max-[899px]:h-[150px]!"
          />
        </div>
      </div>

      <div className="flex flex-col justify-center px-6 py-12 min-[900px]:px-[12%]">
        <div className="w-full max-w-[420px]">
          <h1 className="text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.15] font-bold text-oxblood">
            Đăng nhập quản trị
          </h1>
          <p className="mt-3 font-read text-[1.125rem] leading-relaxed">
            Dành cho ban quản trị Happy Bishops để viết và sửa bài.
          </p>

          <form onSubmit={handleLogin} className="mt-9 space-y-5">
            <div>
              <label htmlFor="username" className="mb-2 block font-medium">
                Tài khoản
              </label>
              <input
                id="username"
                type="text"
                required
                autoComplete="username"
                autoCapitalize="none"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="field"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label htmlFor="password" className="font-medium">
                  Mật khẩu
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="focus-ring cursor-pointer rounded-sm text-[0.9375rem] font-medium text-oxblood underline underline-offset-4"
                >
                  {showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                </button>
              </div>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-describedby={errorMsg ? "login-error" : undefined}
                className="field"
              />
            </div>

            {errorMsg && (
              <p id="login-error" role="alert" className="rounded-xl bg-[#ffdcd9] px-4 py-3 font-medium text-[#7d1020]">
                {errorMsg}
              </p>
            )}

            <button type="submit" disabled={loading} className="btn focus-ring w-full">
              {loading ? "Đang đăng nhập" : "Đăng nhập"}
            </button>
          </form>

          <Link href="/" className="prose-link mt-10 inline-flex min-h-[44px] items-center">
            Về trang chủ
          </Link>
        </div>
      </div>
    </main>
  );
}
