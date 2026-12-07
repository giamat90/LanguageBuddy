import { getDb, _resetDbForTests } from '../src/data/db';
import { submitOnboarding, fetchProfile, setLearnerLevel } from '../src/services/profileService';
import { fetchTodayWord } from '../src/services/wordService';
import { WORD_BANK } from '../src/data/wordbank';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const sqlite = require('expo-sqlite');

const PREFS = { food: 0.8, travel: 0.8, work: 0.8, culture: 0.8, home: 0.8, leisure: 0.8, health: 0.8, shopping: 0.8 };

beforeEach(() => {
  sqlite.__reset();
  _resetDbForTests();
});

describe('setLearnerLevel', () => {
  it('stores the new level and leaves the topics alone', async () => {
    await submitOnboarding({ cefr_level: 'A1', topic_preferences: PREFS });
    expect(await setLearnerLevel('B1')).toBe('B1');
    const p = await fetchProfile();
    expect(p!.cefrLevel).toBe('B1');
    expect(p!.topicPreferences).toEqual(PREFS);
  });

  it('coerces a level the language does not have, instead of storing garbage', async () => {
    await submitOnboarding({ cefr_level: 'A1', topic_preferences: PREFS });
    expect(await setLearnerLevel('nonsense; DROP TABLE x')).toBe('A1');
    expect((await fetchProfile())!.cefrLevel).toBe('A1');
  });

  it('throws when there is no profile', async () => {
    await expect(setLearnerLevel('B1')).rejects.toThrow();
  });

  it("keeps today's word, and the next new word comes from the new level", async () => {
    await submitOnboarding({ cefr_level: 'A1', topic_preferences: PREFS });
    const today = await fetchTodayWord();
    await setLearnerLevel('B2');
    expect((await fetchTodayWord())!.word).toBe(today!.word);

    const db = await getDb();
    await db.runAsync('DELETE FROM daily_items');
    const next = await fetchTodayWord();
    expect(WORD_BANK.B2.some((e) => e.word === next!.word)).toBe(true);
  });
});
