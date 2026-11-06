import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { ArticleSchema } from "@wikisites/shared/schemas/content";
import { ProviderSchema } from "@wikisites/shared/schemas/provider";

const articles = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "src/content/articles" }),
  schema: ArticleSchema,
});

const providers = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "src/content/providers" }),
  schema: ProviderSchema,
});

export const collections = { articles, providers };
