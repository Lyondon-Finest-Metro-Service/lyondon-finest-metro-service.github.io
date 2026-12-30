import { defineConfig } from 'astro/config';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readConfig } from './zurp-o-matic/config.mjs';

const config = readConfig(fileURLToPath(new URL('.', import.meta.url)));

const catalogReport = {
  name: 'catalog-report',
  hooks: {
    'astro:build:done': async () => {
      const { loadBuiltCatalog } = await import('./zurp-o-matic/catalog/built.mjs');
      const { catalogReport, publishCatalogReport, REPORT_FILE } = await import('./zurp-o-matic/catalog/report.mjs');
      publishCatalogReport(catalogReport(await loadBuiltCatalog({ root: config.root, config })), { file: join(config.root, REPORT_FILE) });
    },
  },
};

export default defineConfig({ site: config.site, integrations: [catalogReport] });
