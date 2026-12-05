import { searchKey, vaultSearchFields, filterVault } from '../src/lib/vaultSearch';
import { de } from '../src/languages/de';
import { testPack } from '../test-support/testPack';
import type { LanguagePack } from '../src/languages/types';

jest.mock('../src/lib/reading/lookup', () => ({
  bankReading: (word: string) => (word === '你好' ? { pronunciation: 'nǐ hǎo' } : null),
}));

interface Row { word: string; article: string | null; meaning: string | null }

const rows = (pack: LanguagePack, items: Row[], query: string) =>
  filterVault(items, query, (r) => vaultSearchFields(r, r.meaning, pack)).map((r) => r.word);

describe('searchKey', () => {
  it('folds case, accents, ß and whitespace', () => {
    expect(searchKey('  Gemütlichkeit ')).toBe('gemutlichkeit');
    expect(searchKey('Straße')).toBe('strasse');
    expect(searchKey('nǐ hǎo')).toBe('nihao');
    expect(searchKey('Árbol')).toBe('arbol');
  });
});

describe('filterVault (German pack)', () => {
  const items: Row[] = [
    { word: 'Bahnhof', article: 'der', meaning: 'stazione' },
    { word: 'Gemütlichkeit', article: 'die', meaning: 'accoglienza' },
    { word: 'Straße', article: 'die', meaning: 'strada' },
    { word: 'Katze', article: 'die', meaning: 'gatto' },
  ];

  it('returns the items unchanged for a blank query', () => {
    expect(rows(de, items, '')).toEqual(['Bahnhof', 'Gemütlichkeit', 'Straße', 'Katze']);
    expect(rows(de, items, '   ')).toEqual(['Bahnhof', 'Gemütlichkeit', 'Straße', 'Katze']);
  });

  it('finds a word by its headword, case- and accent-insensitive', () => {
    expect(rows(de, items, 'BAHN')).toEqual(['Bahnhof']);
    expect(rows(de, items, 'gemutlich')).toEqual(['Gemütlichkeit']);
    expect(rows(de, items, 'strasse')).toEqual(['Straße']);
  });

  it('finds a word with its article', () => {
    expect(rows(de, items, 'die Katze')).toEqual(['Katze']);
  });

  it('finds a word by its displayed meaning', () => {
    expect(rows(de, items, 'gatto')).toEqual(['Katze']);
    expect(rows(de, items, 'Stazione')).toEqual(['Bahnhof']);
  });

  it('returns nothing when no field matches', () => {
    expect(rows(de, items, 'zzz')).toEqual([]);
  });

  it('ranks headword prefix, then headword contains, then meaning only; ties keep the input order', () => {
    const ranked: Row[] = [
      { word: 'Ort', article: 'der', meaning: 'luogo di strada' }, // meaning only
      { word: 'Hauptstraße', article: 'die', meaning: 'via principale' }, // headword contains
      { word: 'Straßenbahn', article: 'die', meaning: 'tram' }, // prefix
      { word: 'Straße', article: 'die', meaning: 'strada' }, // prefix
    ];
    expect(rows(de, ranked, 'stra')).toEqual(['Straßenbahn', 'Straße', 'Hauptstraße', 'Ort']);
  });
});

describe('filterVault (testPack, Spanish-like)', () => {
  const items: Row[] = [
    { word: 'mañana', article: null, meaning: 'domani' },
    { word: 'árbol', article: 'el', meaning: 'albero' },
  ];

  it('ignores accents and finds by meaning', () => {
    expect(rows(testPack, items, 'arbol')).toEqual(['árbol']);
    expect(rows(testPack, items, 'manana')).toEqual(['mañana']);
    expect(rows(testPack, items, 'domani')).toEqual(['mañana']);
  });
});

describe('the reading layer', () => {
  const item: Row = { word: '你好', article: null, meaning: 'ciao' };

  it('a pack with a reading finds a word by its pinyin, with or without tones', () => {
    const reading = { ...testPack, reading: {} } as unknown as LanguagePack;
    expect(rows(reading, [item], 'nihao')).toEqual(['你好']);
    expect(rows(reading, [item], 'nǐ hǎo')).toEqual(['你好']);
    expect(rows(reading, [item], '你')).toEqual(['你好']);
  });

  it('a pack without one does not search the pinyin', () => {
    expect(rows(testPack, [item], 'nihao')).toEqual([]);
  });
});
