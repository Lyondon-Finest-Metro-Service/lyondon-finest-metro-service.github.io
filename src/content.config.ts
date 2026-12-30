import { defineCollection } from 'astro:content';
import { repoProductsLoader } from '../zurp-o-matic/catalog/loader.mjs';
import { collectionSchema } from '../zurp-o-matic/catalog/schema.mjs';
import { readConfig } from '../zurp-o-matic/config.mjs';

const config = readConfig(process.cwd());

const repoProducts = defineCollection({
  loader: repoProductsLoader(),
  schema: ({ image }) => collectionSchema(config, image()),
});

export const collections = { repoProducts };
