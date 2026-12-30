import { getCollection } from 'astro:content';
import { join } from 'node:path';
import { assembleCatalog, catalogSections } from '../../zurp-o-matic/catalog/assemble.mjs';
import { readConfig } from '../../zurp-o-matic/config.mjs';

export const DEFAULT_LANG = 'fr';
export const config = readConfig(process.cwd());

/** The lines of the network, by section of the vocabulary. A section out of it has no letter. */
const LINES = {
  Exploitation: { letter: 'A', title: { fr: 'Exploitation', en: 'Operations' } },
  Stations: { letter: 'B', title: { fr: 'Stations', en: 'Stations' } },
  'Matériel roulant': { letter: 'C', title: { fr: 'Matériel roulant', en: 'Rolling stock' } },
  Homologation: { letter: 'D', title: { fr: 'Homologation', en: 'Homologation' } },
};
export const lineOf = (section) => LINES[section] ?? { letter: null, title: section };

const STATUSES = {
  released: { state: 'open', label: { fr: 'En service', en: 'In service' } },
  works: { state: 'works', label: { fr: 'En travaux', en: 'Under construction' } },
  closed: { state: 'closed', label: { fr: 'Hors service', en: 'Out of service' } },
};
/** A status out of the vocabulary is shown as the sheet writes it. */
export const statusOf = (status) => STATUSES[status] ?? { state: 'other', label: status };

/** The number of a station, drawn from its slug: the same for as long as the repository keeps its name. */
export function numberOf(slug, letter) {
  let h = 7;
  for (const c of slug) h = (h * 31 + c.charCodeAt(0)) % 900;
  return `${1 + (h % 9)}${letter ?? 'X'}${String(10 + (h % 90))}`;
}

export const TABS = {
  overview: { fr: 'Présentation', en: 'Overview' },
  assembly: { fr: 'Montage', en: 'Assembly' },
  setup: { fr: 'Mise en service', en: 'Setup' },
  usage: { fr: 'Utilisation', en: 'Usage' },
};

export const dateOf = (iso) => Object.fromEntries(
  ['fr', 'en'].map((l) => [l, new Intl.DateTimeFormat(l === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }).format(new Date(iso))]),
);

/** The network: each line that has a station, with its stations in display order. */
export async function network() {
  const all = (await getCollection('repoProducts')).map((e) => e.data);
  const sections = config.vocabulary.sections.map((id) => ({ id }));
  const products = assembleCatalog({ products: all, sections });
  const lines = catalogSections(sections, products)
    .map(({ id }) => ({ id, ...lineOf(id), stations: products.filter((p) => p.section === id) }))
    .filter((l) => l.stations.length);
  return { products, lines };
}
