import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { ArticleSchema } from "@wikisites/shared/schemas/content";
import { ProviderSchema } from "@wikisites/shared/schemas/provider";
import { PriceFileSchema } from "@wikisites/shared/schemas/price";

const articles = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "src/content/articles" }),
  schema: ArticleSchema,
});

const providers = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "src/content/providers" }),
  schema: ProviderSchema,
});

const prices = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "src/content/prices" }),
  schema: PriceFileSchema,
});

export const collections = { articles, providers, prices };
