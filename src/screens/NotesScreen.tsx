import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { EmptyState } from '../components/ui';
import { colors, radii, spacing, type } from '../theme';
import { t } from '../i18n';
import { useApp } from '../state/AppContext';
import { CATEGORY_GLYPHS, CATEGORY_KEYS, type CategoryKey } from '../domain/categories';
import { listNotes } from '../db/repositories';
import type { Note } from '../domain/types';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function NotesScreen() {
  const navigation = useNavigation<Nav>();
  const { dataVersion } = useApp();
  const [notes, setNotes] = useState<Note[]>([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<CategoryKey | null>(null);

  useFocusEffect(
    useCallback(() => {
      listNotes().then(setNotes);
    }, [dataVersion]),
  );

  const filtered = notes.filter((n) => {
    if (filter && n.category !== filter) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q);
    }
    return true;
  });

  // Only show category chips for categories that actually have notes.
  const usedCategories = CATEGORY_KEYS.filter((k) => notes.some((n) => n.category === k));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('notes.title')}</Text>
      <TextInput
        style={styles.search}
        value={query}
        onChangeText={setQuery}
        placeholder={t('notes.searchPlaceholder')}
        placeholderTextColor={colors.textMuted}
      />

      {usedCategories.length > 0 && (
        <View style={styles.chips}>
          <Pressable
            style={[styles.chip, filter === null && styles.chipActive]}
            onPress={() => setFilter(null)}
          >
            <Text style={[styles.chipLabel, filter === null && styles.chipLabelActive]}>
              {t('notes.all')}
            </Text>
          </Pressable>
          {usedCategories.map((k) => (
            <Pressable
              key={k}
              style={[styles.chip, filter === k && styles.chipActive]}
              onPress={() => setFilter(filter === k ? null : k)}
            >
              <Text style={[styles.chipLabel, filter === k && styles.chipLabelActive]}>
                {CATEGORY_GLYPHS[k]} {t(`categories.${k}`)}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      {filtered.length === 0 ? (
        <EmptyState message={t('notes.empty')} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingBottom: spacing.xl }}
          renderItem={({ item }) => (
            <Pressable
              style={styles.row}
              onPress={() => navigation.navigate('Guide', { noteId: item.id })}
            >
              <Text style={styles.glyph}>
                {CATEGORY_GLYPHS[item.category as CategoryKey] ?? '📍'}
              </Text>
              <View style={{ flex: 1, paddingHorizontal: spacing.s }}>
                <Text style={type.body} numberOfLines={1}>
                  {item.title}
                </Text>
                {item.body.trim().length > 0 && !item.body.includes('__pathpin') && (
                  <Text style={type.caption} numberOfLines={1}>
                    {item.body}
                  </Text>
                )}
              </View>
              {item.reminderRadiusM !== null && <Text style={styles.bell}>🔔</Text>}
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.m },
  title: { ...type.title, marginBottom: spacing.m },
  search: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.m,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
    marginBottom: spacing.s,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: spacing.m },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: colors.surface,
  },
  chipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipLabel: { fontSize: 13, color: colors.text },
  chipLabelActive: { color: '#FFF', fontWeight: '600' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.m,
    padding: spacing.m,
    marginBottom: spacing.s,
  },
  glyph: { fontSize: 26 },
  bell: { fontSize: 16 },
});
