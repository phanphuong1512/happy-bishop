import { getCloudflareContext } from "@opennextjs/cloudflare";
import { coverWidths } from "@/lib/site";

type Bindings = {
  R2?: { get(key: string): Promise<{ body: ReadableStream } | null> };
  IMAGES?: {
    input(body: ReadableStream): {
      transform(options: { width: number; fit: "scale-down" }): {
        output(options: { format: "image/webp"; quality: number }): Promise<{ response(): Response }>;
      };
    };
  };
};

/** Serves an uploaded photo at a sensible size; if that fails, the original. */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const key = params.get("key") ?? "";
  const width = Number(params.get("w"));
  if (!/^blog\/[\w.-]+$/.test(key) || !coverWidths.includes(width)) {
    return new Response("Bad request", { status: 400 });
  }

  const edge = (globalThis as { caches?: { default?: Cache } }).caches?.default;
  const cacheKey = new Request(request.url);
  try {
    const hit = await edge?.match(cacheKey);
    if (hit) return new Response(hit.body, hit);

    const { env, ctx } = await getCloudflareContext({ async: true });
    const { R2, IMAGES } = env as unknown as Bindings;
    const photo = await R2?.get(key);
    if (photo && IMAGES) {
      const image = await IMAGES.input(photo.body)
        .transform({ width, fit: "scale-down" })
        .output({ format: "image/webp", quality: 80 });
      const resized = image.response();
      if (resized.ok) {
        // File names are unique per upload, so a copy never goes stale.
        const response = new Response(resized.body, {
          headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" },
        });
        if (edge) ctx.waitUntil(edge.put(cacheKey, response.clone()));
        return response;
      }
    }
  } catch (error) {
    console.error("Resizing a cover failed:", error);
  }
  return new Response(null, {
    status: 302,
    headers: { Location: `https://assets.happybishops.com/${key}`, "Cache-Control": "no-store" },
  });
}
