import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

const site = "https://encyclopeptide.com";

const staticPages = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/peptides/", priority: "0.9", changefreq: "weekly" },
  { path: "/classification/", priority: "0.8", changefreq: "monthly" },
  { path: "/synthesis/", priority: "0.8", changefreq: "monthly" },
  { path: "/pharmacology/", priority: "0.8", changefreq: "monthly" },
  { path: "/glossary/", priority: "0.7", changefreq: "monthly" },
  { path: "/providers/", priority: "0.9", changefreq: "weekly" },
  { path: "/providers/methodology/", priority: "0.7", changefreq: "monthly" },
];

export const GET: APIRoute = async () => {
  const articles = await getCollection("articles");
  const articlePages = articles.map((article) => ({
    path: `/articles/${article.id}`,
    priority: "0.8",
    changefreq: "weekly",
    lastmod: article.data.pubDate.toISOString().split("T")[0],
  }));

  const providers = await getCollection("providers");
  const providerPages = providers.map((p) => ({
    path: `/providers/${p.id}`,
    priority: "0.8",
    changefreq: "weekly",
    lastmod: p.data.lastReviewed.toISOString().split("T")[0],
  }));

  const allPages = [...staticPages, ...providerPages, ...articlePages];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPages
  .map(
    (page) => `  <url>
    <loc>${site}${page.path}</loc>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
${page.lastmod ? `    <lastmod>${page.lastmod}</lastmod>` : ""}
  </url>`,
  )
  .join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
};
