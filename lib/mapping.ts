import { parseCurrency, parseDate } from './format';
import { CanonicalKey } from '@/components/ColumnMapper';
import { enrichPMB, Row } from './pmb';

next build

 ⚠ `experimental.typedRoutes` has been moved to `typedRoutes`. Please update your next.config.ts file accordingly.
 ⚠ Warning: Next.js inferred your workspace root, but it may not be correct.
 We detected multiple lockfiles and selected the directory of C:\Users\xanbu\pnpm-lock.yaml as the root directory.
 To silence this warning, set `outputFileTracingRoot` in your Next.js config, or consider removing one of the lockfiles if it's not needed.
   See https://nextjs.org/docs/app/api-reference/config/next-config-js/output#caveats for more information.
 Detected additional lockfiles:
   * C:\Users\xanbu\Desktop\KPIV3\KPIFresh\package-lock.json

   ▲ Next.js 15.5.6
   - Experiments (use with caution):
     ✓ typedRoutes


function norm(s: string) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim(); }
export type Mapping = Record<CanonicalKey, string>;

export function autoMapColumns(headers: string[]): Mapping {
  const m: Partial<Mapping> = {};
  for (const key of Object.keys(SYNONYMS) as CanonicalKey[]) {
    const syns = [key, ...(SYNONYMS[key]||[])].map(norm);
    const hit = headers.find(h => syns.includes(norm(h)));
    if (hit) (m as any)[key] = hit;
  }
  return m as Mapping;
}

export function applyMapping(rows: any[], mapping: Mapping): Row[] {
  const out: Row[] = rows.map(r => {
    const o:any = {};
    for (const key of Object.keys(mapping) as CanonicalKey[]) {
      const col = mapping[key];
      o[key] = r[col];
    }
    o.claimed = parseCurrency(o.claimed);
    o.paid_scheme = parseCurrency(o.paid_scheme);
    o.paid_member = parseCurrency(o.paid_member);
    o.shortfall = (typeof o.shortfall === 'number' && isFinite(o.shortfall)) ? o.shortfall : (o.claimed - o.paid_scheme - o.paid_member);
    o.service_date = parseDate(o.service_date);
    o.next_check = parseDate(o.next_check);
    o.tariff = String(o.tariff ?? '');
    return o as Row;
  });
  return enrichPMB(out);
}
