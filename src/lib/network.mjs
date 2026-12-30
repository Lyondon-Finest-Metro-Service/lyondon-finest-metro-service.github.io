import { getCollection } from 'astro:content';
import { join } from 'node:path';
import { assembleCatalog, catalogSections } from '../../zurp-o-matic/catalog/assemble.mjs';
import { readConfig } from '../../zurp-o-matic/config.mjs';

export const DEFAULT_LANG = 'fr';
export const config = readConfig(process.cwd());

/** The lines of the network, by section of the vocabulary. A section out of it gets NO_LINE. */
const LINES = {
  Exploitation: { letter: 'A', colour: '#d9412b', ink: '#fff', title: { fr: 'Exploitation', en: 'Operations' } },
  Stations: { letter: 'B', colour: '#1c7f54', ink: '#fff', title: { fr: 'Stations', en: 'Stations' } },
  'Matériel roulant': { letter: 'C', colour: '#f2b21b', ink: '#101b45', title: { fr: 'Matériel roulant', en: 'Rolling stock' } },
  Homologation: { letter: 'D', colour: '#7a5aa8', ink: '#fff', title: { fr: 'Homologation', en: 'Approval' } },
};
const NO_LINE = { letter: null, colour: '#6b7689', ink: '#fff' };
export const lineOf = (section) => LINES[section] ?? { ...NO_LINE, title: section };

const STATUSES = {
  released: { state: 'open', label: { fr: 'En service', en: 'In service' } },
  works: { state: 'works', label: { fr: 'En travaux', en: 'Under construction' } },
  closed: { state: 'closed', label: { fr: 'Hors service', en: 'Out of service' } },
};
/** A status out of the vocabulary is shown as the sheet writes it. */
export const statusOf = (status) => STATUSES[status] ?? { state: 'other', label: status };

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
