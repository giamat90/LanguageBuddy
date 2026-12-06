import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { t } from '../../i18n';

/** The search box of the word lists (TASK-082, TASK-083): a text field with a clear button. */
export default function SearchField({ value, onChange, testID = 'vault-search' }: {
  value: string; onChange: (v: string) => void; testID?: string;
}) {
  return (
    <View style={styles.row}>
      <TextInput
        testID={testID}
        style={[typography.body, styles.input]}
        value={value}
        onChangeText={onChange}
        placeholder={t('vault_search_placeholder')}
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel={t('vault_search_placeholder')}
      />
      {value.length > 0 ? (
        <TouchableOpacity
          onPress={() => onChange('')}
          style={styles.clear}
          accessibilityRole="button"
          accessibilityLabel={t('vault_search_clear')}
        >
          <Text style={[typography.body, { color: colors.muted }]}>✕</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 12,
    paddingLeft: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.cream,
  },
  input: { flex: 1, minHeight: 44, color: colors.ink, paddingVertical: 8 },
  clear: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});
