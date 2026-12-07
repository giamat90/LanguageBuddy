import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { t } from '../../i18n';
import { getActivePack } from '../../languages';
import { fetchProfile, setLearnerLevel } from '../../services/profileService';
import { useUserStore } from '../../store/useUserStore';
import type { CefrLevel } from '../../data/wordbank';

/**
 * Settings section: the learner's level (TASK-085). A tap is saved at once and applies from the
 * next new daily word. A second tap during a save is ignored so writes never overlap. A language
 * with a single level has nothing to choose, so the section is not shown.
 */
export default function LevelPreference() {
  const levels = getActivePack().levels;
  const [level, setLevel] = useState<CefrLevel | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const saving = useRef(false);
  const setCefrLevel = useUserStore((s) => s.setCefrLevel);

  useEffect(() => {
    if (levels.length < 2) return;
    let alive = true;
    fetchProfile()
      .then((p) => { if (alive && p) setLevel(p.cefrLevel); })
      .catch((e) => console.error('[LevelPreference] load failed:', e));
    return () => { alive = false; };
  }, [levels.length]);

  if (levels.length < 2 || !level) return null;

  const onSelect = async (next: CefrLevel) => {
    if (saving.current || next === level) return;
    saving.current = true;
    setMessage(null);
    const previous = level;
    setLevel(next);
    try {
      const stored = await setLearnerLevel(next);
      setLevel(stored);
      setCefrLevel(stored);
    } catch (e) {
      console.error('[LevelPreference] save failed:', e);
      setLevel(previous);
      setMessage(t('settings_level_error'));
    } finally {
      saving.current = false;
    }
  };

  return (
    <View>
      <Text style={[typography.uiSmall, styles.sectionLabel]}>{t('settings_level_section')}</Text>
      <Text style={[typography.uiSmall, styles.note]}>{t('settings_level_note')}</Text>
      <View style={styles.chips}>
        {levels.map((l) => {
          const on = l === level;
          return (
            <TouchableOpacity
              key={l}
              testID={`level-chip-${l}`}
              style={[styles.chip, on && styles.chipOn]}
              onPress={() => onSelect(l)}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={l}
            >
              <Text style={[typography.body, { color: colors.ink, fontWeight: on ? '700' : '400' }]}>{l}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {message ? (
        <Text style={[typography.uiSmall, { color: colors.diePink, marginTop: 8 }]}>{message}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  sectionLabel: { color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 28, marginBottom: 8 },
  note: { color: colors.muted, lineHeight: 18, marginBottom: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: {
    minWidth: 56, minHeight: 44, borderRadius: 12, borderWidth: 1.5, borderColor: colors.border,
    backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14,
  },
  chipOn: { borderColor: colors.forest, backgroundColor: colors.forestLight },
});
