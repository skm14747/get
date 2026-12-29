import type { MetadataRoute } from "next";
import { browseGroups } from "@/lib/browse";
import { allBlogSlugs } from "@/lib/blog";
import { allGuideSlugs } from "@/lib/guide-content";
import { launchLocales } from "@/lib/locales";
import { localePath, type IndexableId } from "@/lib/hreflang";
import { tools } from "@/lib/tools";
import { canonicalUrl } from "@/lib/site";

type Alternates = MetadataRoute.Sitemap[number]["alternates"];

const published = launchLocales.filter((locale) => locale.published);

/** Path of a blog page for a locale: `/blog/x` for English, `/es/blog/x` otherwise. */
function blogPath(localeCode: string, urlStrategy: "unprefixed" | "prefix", path: string): string {
  return urlStrategy === "unprefixed" ? path : `/${localeCode}${path}`;
}

/** hreflang map for the home page and tool pages, which exist under every published locale. */
function pageAlternates(page: IndexableId): Alternates {
  const languages: Record<string, string> = {};
  for (const locale of published) {
    const path = localePath(locale, page);
    if (!path) continue;
    languages[locale.htmlLang] = canonicalUrl(path);
    if (locale.urlStrategy === "unprefixed") languages["x-default"] = canonicalUrl(path);
  }
  return { languages };
}

/** hreflang map for blog pages, which are served at `/{locale}/blog/...`. */
function blogAlternates(path: string): Alternates {
  const languages: Record<string, string> = {};
  for (const locale of published) {
    languages[locale.htmlLang] = canonicalUrl(blogPath(locale.code, locale.urlStrategy, path));
  }
  languages["x-default"] = canonicalUrl(path);
  return { languages };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  // Home and tool pages: one entry per published locale, each carrying the full hreflang set.
  const localizedPages: { id: IndexableId; priority: number }[] = [
    { id: "home", priority: 1 },
    ...tools.map((tool) => ({ id: tool.id as IndexableId, priority: 0.8 })),
  ];
  for (const { id, priority } of localizedPages) {
    const alternates = pageAlternates(id);
    for (const locale of published) {
      const path = localePath(locale, id);
      if (!path) continue;
      const isDefault = locale.urlStrategy === "unprefixed";
      entries.push({
        url: canonicalUrl(path),
        lastModified: now,
        changeFrequency: id === "home" ? "weekly" : "monthly",
        priority: isDefault ? priority : Number((priority - 0.1).toFixed(1)),
        images: isDefault && id === "home" ? [canonicalUrl("/opengraph-image")] : undefined,
        alternates,
      });
    }
  }

  // Blog index and posts: also served under every published locale.
  for (const path of ["/blog", ...allBlogSlugs().map((slug) => `/blog/${slug}`)]) {
    const alternates = blogAlternates(path);
    for (const locale of published) {
      entries.push({
        url: canonicalUrl(blogPath(locale.code, locale.urlStrategy, path)),
        lastModified: now,
        changeFrequency: path === "/blog" ? "weekly" : "monthly",
        priority: path === "/blog" ? 0.7 : 0.6,
        alternates,
      });
    }
  }

  // English-only pages. There are no `/{locale}/privacy`, `/{locale}/contact`,
  // `/{locale}/topics/...` or `/{locale}/guides/...` routes, so these get a single
  // entry and no hreflang.
  const englishOnly: { path: string; priority: number }[] = [
    { path: "/privacy", priority: 0.5 },
    { path: "/contact", priority: 0.5 },
    ...browseGroups.map((group) => ({ path: group.path, priority: 0.7 })),
    { path: "/guides", priority: 0.7 },
    ...allGuideSlugs().map((slug) => ({ path: `/guides/${slug}`, priority: 0.7 })),
  ];
  for (const { path, priority } of englishOnly) {
    entries.push({
      url: canonicalUrl(path),
      lastModified: now,
      changeFrequency: "monthly",
      priority,
    });
  }

  return entries;
}
