/** Search of the saved words by headword or meaning (TASK-082). Pure: the screen supplies the meaning it shows. */
import type { LanguagePack } from '../languages/types';
import { bankReading } from './reading/lookup';

/**
 * Lower-case, no diacritics, ß→ss, no whitespace: the form both sides of a comparison take.
 * Generic Unicode folding for any script, so it serves the meaning in any UI language too.
 */
export function searchKey(s: string): string {
  return s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/\s+/g, '');
}

export interface SearchFields {
  headwords: string[];
  meanings: string[];
}

/**
 * The texts a saved word is found by: the headword (also as the pack folds it, and with its
 * article), its reading when the pack has a reading layer, and the meaning the row displays.
 * The reading ignores the pinyin visibility setting: finding a word never reveals an answer.
 */
export function vaultSearchFields(
  item: { word: string; article: string | null },
  meaning: string | null,
  pack: LanguagePack,
): SearchFields {
  const headwords = [item.word, pack.fold(item.word)];
  if (item.article) headwords.push(`${item.article} ${item.word}`);
  if (pack.reading) {
    const reading = bankReading(item.word)?.pronunciation;
    if (reading) headwords.push(reading);
  }
  return { headwords, meanings: meaning ? [meaning] : [] };
}

// Lower ranks come first.
const PREFIX = 0;
const HEADWORD = 1;
const MEANING = 2;

function rank(fields: SearchFields, queries: string[]): number | null {
  const heads = fields.headwords.map(searchKey);
  const hit = (keys: string[], test: (k: string, q: string) => boolean) =>
    keys.some((k) => queries.some((q) => test(k, q)));
  if (hit(heads, (k, q) => k.startsWith(q))) return PREFIX;
  if (hit(heads, (k, q) => k.includes(q))) return HEADWORD;
  if (hit(fields.meanings.map(searchKey), (k, q) => k.includes(q))) return MEANING;
  return null;
}

/**
 * The items matching `query`, ranked headword prefix > headword contains > meaning only,
 * keeping the input order within a rank. A blank query returns the items unchanged.
 * `fold` is the pack's own folding, applied to the query as an alternative form.
 */
export function filterVault<T>(
  items: readonly T[],
  query: string,
  fieldsOf: (item: T) => SearchFields,
  fold?: (s: string) => string,
): T[] {
  const base = searchKey(query);
  if (!base) return [...items];
  const queries = [base];
  if (fold) {
    const folded = searchKey(fold(query));
    if (folded && folded !== base) queries.push(folded);
  }
  const ranked: { item: T; rank: number; index: number }[] = [];
  items.forEach((item, index) => {
    const r = rank(fieldsOf(item), queries);
    if (r !== null) ranked.push({ item, rank: r, index });
  });
  ranked.sort((a, b) => a.rank - b.rank || a.index - b.index);
  return ranked.map((r) => r.item);
}
