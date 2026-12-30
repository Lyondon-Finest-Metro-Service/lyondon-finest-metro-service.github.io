import { card } from '../../lib/card.mjs';
import { network } from '../../lib/network.mjs';

export async function getStaticPaths() {
  const { products } = await network();
  return [{ params: { card: 'network' }, props: {} }, ...products.map((p) => ({ params: { card: `station-${p.slug}` }, props: { name: p.name, poster: p.poster?.fsPath ?? null } }))];
}
export const GET = async ({ props }) => new Response(await card(props), { headers: { 'Content-Type': 'image/png' } });
