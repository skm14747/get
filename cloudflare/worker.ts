import handler from "../.open-next/worker.js";

const APEX_HOST = "goeasytools.com";
const CANONICAL_HOST = `www.${APEX_HOST}`;

type Env = { CF_VERSION_METADATA: { id: string } };
type Ctx = { waitUntil(promise: Promise<unknown>): void };

/**
 * Key for the page cache, or null when the request must not use it. Pages are
 * the same for every visitor and only change on deploy, but the root layout
 * reads x-locale with headers(), so Next.js renders them on every request.
 * Client-side navigation (RSC) and query strings are never cached.
 */
function pageCacheKey(request: Request, url: URL, env: Env): Request | null {
  if (request.method !== "GET" || url.search || request.headers.has("RSC") || request.headers.has("Range")) return null;
  if (url.pathname.startsWith("/_next/") || url.pathname.startsWith("/api/")) return null;
  return new Request(`${url.origin}${url.pathname}?v=${env.CF_VERSION_METADATA.id}`);
}

/** Host rules Vercel applied at its edge: HTTPS, apex to www, noindex on preview hosts. */
const worker = {
  async fetch(request: Request, env: Env, ctx: Ctx): Promise<Response> {
    const url = new URL(request.url);
    const isSite = url.hostname === CANONICAL_HOST || url.hostname === APEX_HOST;

    if (isSite && (url.protocol === "http:" || url.hostname !== CANONICAL_HOST)) {
      url.protocol = "https:";
      url.hostname = CANONICAL_HOST;
      return new Response(null, { status: 308, headers: { Location: url.toString() } });
    }

    const cache = (caches as unknown as { default: Cache }).default;
    const key = pageCacheKey(request, url, env);
    const cached = key && (await cache.match(key));
    if (cached) {
      const hit = new Response(cached.body, cached);
      hit.headers.set("Cache-Control", "public, max-age=0, must-revalidate");
      hit.headers.set("x-page-cache", "HIT");
      return hit;
    }

    // Only the middleware may set x-locale: a visitor's own value would change
    // the page language, and that copy would then be cached for everyone.
    const headers = new Headers(request.headers);
    headers.delete("x-locale");
    const response: Response = await handler.fetch(new Request(request, { headers }), env, ctx);
    const out = new Response(response.body, response);
    // The adapter emits s-maxage of up to a year on pages. A new
    // deploy must show up at once, so clients and proxies must revalidate.
    if (out.headers.get("Cache-Control")?.startsWith("s-maxage")) {
      out.headers.set("Cache-Control", "public, max-age=0, must-revalidate");
    }
    if (!isSite) out.headers.set("X-Robots-Tag", "noindex, nofollow");
    const isPage = out.headers.get("Content-Type")?.startsWith("text/html");
    if (key && isPage && out.status === 200 && !out.headers.has("Set-Cookie")) {
      const copy = out.clone();
      copy.headers.set("Cache-Control", "public, max-age=86400");
      copy.headers.delete("Vary");
      ctx.waitUntil(cache.put(key, copy));
      out.headers.set("Cache-Control", "public, max-age=0, must-revalidate");
      out.headers.set("x-page-cache", "MISS");
    }
    return out;
  },
};

export default worker;
