import MarkdownIt from 'markdown-it';
import { manualHeadings, manualLink } from '../../zurp-o-matic/catalog/manual-links.mjs';

const markdown = new MarkdownIt({ html: false });

function hrefOf(link, product, tabs) {
  if (link.kind === 'outside') return product.repo;
  if (link.kind !== 'manual' || !tabs.includes(link.name)) return link.url;
  const text = `#${link.name}.${link.lang}`;
  return link.sectionFound ? `${text}.${encodeURIComponent(link.section)}` : text;
}

/** The HTML of `file`, one of the files of the tab `name`; `tabs`: the names of the tabs the page shows. */
export function manualHtml(product, name, file, tabs) {
  const tokens = markdown.parse(file.markdown, {});
  const headings = manualHeadings(file.markdown);
  tokens.filter((t) => t.type === 'heading_open').forEach((title, n) => {
    const { anchor } = headings[n];
    if (anchor) title.attrSet('id', `${name}.${file.lang}.${anchor}`);
  });
  for (const token of tokens.flatMap((t) => t.children ?? [])) {
    if (token.type === 'link_open') token.attrSet('href', hrefOf(manualLink(product, file.file, token.attrGet('href')), product, tabs));
    if (token.type === 'image') {
      const target = file.images.find((i) => i.src === token.attrGet('src'))?.target;
      const local = target && product.manual.images.find((i) => i.source === target);
      if (local) token.attrSet('src', local.image.src);
    }
  }
  return markdown.renderer.render(tokens, markdown.options, {});
}
