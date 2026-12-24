"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { useT } from "@/components/site/shared";

type Square = { row: number; col: number };

const cells: Square[] = Array.from({ length: 64 }, (_, i) => ({
  row: Math.floor(i / 8),
  col: i % 8,
}));

const isLight = ({ row, col }: Square) => (row + col) % 2 === 0;
const same = (a: Square, b: Square) => a.row === b.row && a.col === b.col;
const attacks = (from: Square, to: Square) =>
  !same(from, to) && Math.abs(from.row - to.row) === Math.abs(from.col - to.col);
const nameOf = ({ row, col }: Square) => `${"abcdefgh"[col]}${8 - row}`;

function BishopGlyph({ dark }: { dark: boolean }) {
  return (
    <svg viewBox="0 0 48 48" className="absolute inset-[6%]" aria-hidden="true">
      <g
        fill={dark ? "#580a0a" : "#ad4257"}
        stroke="#fff6e3"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d="M11 43c0-4 4-5 8-6h10c4 1 8 2 8 6z" />
        <path d="M18 37c1-3 1.5-5 1.5-7h9c0 2 .5 4 1.5 7z" />
        <path d="M24 9c-7 5-10.5 10-9 16 .5 2.5 2.5 5 4 5h10c1.5 0 3.5-2.5 4-5 1.5-6-2-11-9-16z" />
        <circle cx="24" cy="7" r="3.2" />
        <path d="M24 15v9M20 19.5h8" fill="none" strokeWidth="2.2" />
      </g>
    </svg>
  );
}

/**
 * The club's name, playable. One bishop only ever reaches half of the board;
 * the pair reaches all of it.
 */
export function TwoBishops() {
  const t = useT();
  const [pair, setPair] = useState(false);
  const [light, setLight] = useState<Square>({ row: 4, col: 2 });
  const [dark, setDark] = useState<Square>({ row: 4, col: 5 });
  const [focus, setFocus] = useState(4 * 8 + 2);
  const boardRef = useRef<HTMLDivElement>(null);

  const place = (square: Square, index: number) => {
    setFocus(index);
    if (isLight(square)) setLight(square);
    else if (pair) setDark(square);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const { row, col } = cells[focus];
    const next = {
      ArrowUp: row > 0 ? focus - 8 : focus,
      ArrowDown: row < 7 ? focus + 8 : focus,
      ArrowLeft: col > 0 ? focus - 1 : focus,
      ArrowRight: col < 7 ? focus + 1 : focus,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setFocus(next);
    (boardRef.current?.children[next] as HTMLElement | undefined)?.focus();
  };

  return (
    <div className="grid items-center gap-10 min-[900px]:grid-cols-[1fr_minmax(0,540px)] min-[900px]:gap-16">
      <div>
        <h2 className="text-[clamp(2rem,4.4vw,3.5rem)] leading-[1.15] font-bold text-balance">
          {t("Tại sao là “Happy Bishops”?", "Why “Happy Bishops”?")}
        </h2>
        <div className="mt-6 max-w-[58ch] space-y-4 font-read text-[1.125rem] leading-[1.65]">
          <p>
            {t(
              "Tên Happy Bishops xuất phát từ chính quân cờ mà chúng mình yêu thích – quân Tượng (Bishop).",
              "The name comes from the piece we love most: the bishop.",
            )}
          </p>
          <p>
            {t(
              "Trên bàn cờ, một quân Tượng khi đứng một mình có những giới hạn nhất định: nó chỉ di chuyển trên một màu ô. Nhưng khi hai quân Tượng phối hợp với nhau, chúng lại trở thành một cặp quân rất mạnh và có thể kiểm soát toàn bộ bàn cờ.",
              "A bishop on its own has a limit: it only ever moves on one colour. But when two bishops work together they become a powerful pair that can control the entire board.",
            )}
          </p>
          <p>
            {t(
              "Hình ảnh đó cũng giống với cách chúng mình nhìn về cộng đồng: khi những người yêu cờ kết nối với nhau, cùng chia sẻ và cùng chơi cờ, sức mạnh của cộng đồng sẽ trở nên lớn hơn rất nhiều.",
              "That is how we see community: when people who love chess connect, share and play together, they become far stronger than they are alone.",
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setPair(!pair)}
          className="focus-ring mt-8 min-h-[52px] cursor-pointer rounded-full bg-cream px-7 text-[1.0625rem] font-bold text-oxblood transition-colors hover:bg-[#ffd9cf]"
        >
          {pair
            ? t("Bớt một quân Tượng", "Take one bishop away")
            : t("Thêm quân Tượng thứ hai", "Add the second bishop")}
        </button>
      </div>

      <div>
        <div
          ref={boardRef}
          role="group"
          aria-label={t("Bàn cờ tương tác", "Interactive chess board")}
          onKeyDown={onKeyDown}
          className="grid aspect-square w-full grid-cols-8 overflow-hidden rounded-xl shadow-[0_0_0_6px_#6f1f22,0_30px_50px_rgba(40,0,5,0.45)]"
        >
          {cells.map((square, index) => {
            const lightSquare = isLight(square);
            const lit = lightSquare || pair;
            const bishop = same(square, light) || (pair && same(square, dark));
            const hit = attacks(light, square) || (pair && attacks(dark, square));
            const what = bishop
              ? t(", quân Tượng đang đứng đây", ", a bishop stands here")
              : hit
                ? t(", đang được kiểm soát", ", controlled")
                : "";
            return (
              <button
                key={index}
                type="button"
                tabIndex={index === focus ? 0 : -1}
                aria-disabled={!lit}
                aria-label={`${nameOf(square)}${what}`}
                onClick={() => place(square, index)}
                className={`relative flex min-h-0! items-center justify-center transition-colors duration-500 focus-visible:z-10 focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-ruby ${
                  lit ? "cursor-pointer" : "cursor-not-allowed"
                } ${lit ? (lightSquare ? "bg-cream" : "bg-rose") : "bg-[#6b1a1e]"}`}
                style={{ transitionDelay: lightSquare ? "0ms" : `${(square.row + square.col) * 22}ms` }}
              >
                {bishop && <BishopGlyph dark={!lightSquare} />}
                {hit && (
                  <span
                    className={`block size-[26%] rounded-full ${lightSquare ? "bg-ruby" : "bg-wine"}`}
                  />
                )}
              </button>
            );
          })}
        </div>
        <p className="mt-6 text-[1.0625rem] leading-snug" aria-live="polite">
          <strong className="text-[1.5rem]">{pair ? "64" : "32"}/64</strong>{" "}
          {pair
            ? t("ô: cả bàn cờ trong tầm với.", "squares: the whole board is within reach.")
            : t("ô: nửa bàn cờ còn lại nằm ngoài tầm với.", "squares: the other half stays out of reach.")}{" "}
          <span className="text-[#ffcfc6]">
            {t("Bấm vào một ô sáng để di chuyển Tượng.", "Press a lit square to move a bishop.")}
          </span>
        </p>
      </div>
    </div>
  );
}
