// The preview card of a page, and of a repository: the door, the name painted on it, the band of checks.
import sharp from 'sharp';
import { textLine } from '../../zurp-o-matic/text-line.mjs';

const FONT = 'src/assets/fonts/BarlowCondensed-ExtraBold.ttf';
const BAND = 48, PAD = 64, SQUARE = BAND / 2;
const line = (text, size, maxWidth) => textLine(text, { fontFile: FONT, size, colour: '#111111', maxWidth });
// A name is a text of a member: a character out of the font takes the line away, not the site.
const memberLine = (name, ...rest) => line(name, ...rest).catch((error) => {
  if (!error.missingCharacters) throw error;
  console.warn(`card of ${name}: drawn without its name — ${error.message}`);
  return null;
});

/** @param {{ name?: string, poster?: string | null, width?: number, height?: number }} card `name` null: the card of the network */
export async function card({ name = null, poster = null, width = 1200, height = 630 }) {
  const door = height - BAND;
  let squares = '';
  for (let x = 0; x < width; x += BAND) squares += `M${x} ${door}h${SQUARE}v${SQUARE}h-${SQUARE}zM${x + SQUARE} ${door + SQUARE}h${SQUARE}v${SQUARE}h-${SQUARE}z`;
  const ground = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#ffc20e"/><rect y="${door}" width="100%" height="${BAND}" fill="#fff"/><path d="${squares}M0 ${door - 4}h${width}v4H0z" fill="#111"/></svg>`;
  const layers = [];
  let room = width - 2 * PAD;
  if (poster) {
    const image = await sharp(poster).resize({ width: 400, height: door - 2 * PAD, fit: 'inside' }).extend({ top: 5, bottom: 5, left: 5, right: 5, background: '#111' }).png().toBuffer({ resolveWithObject: true });
    layers.push({ input: image.data, left: width - PAD - image.info.width, top: Math.round((door - image.info.height) / 2) });
    room -= image.info.width + PAD;
  }
  if (name === null) {
    const lines = [await line('LYONDON FINEST', 230, room), await line('METRO SERVICE', 230, room)];
    const gap = 36;
    let top = Math.round((door - lines[0].height - lines[1].height - gap) / 2);
    for (const l of lines) { layers.push({ input: l.data, left: PAD, top }); top += l.height + gap; }
  } else {
    const org = await line('Lyondon Finest Metro Service', 44, room);
    layers.push({ input: org.data, left: PAD, top: PAD });
    const title = await memberLine(name.toLocaleUpperCase('fr'), 210, room);
    if (title) layers.push({ input: title.data, left: PAD, top: Math.round((door - title.height) / 2) + 24 });
  }
  return sharp(Buffer.from(ground)).composite(layers).png({ palette: true }).toBuffer();
}
