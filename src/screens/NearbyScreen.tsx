import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { EmptyState, PrimaryButton } from '../components/ui';
import { colors, radii, spacing, type } from '../theme';
import { t } from '../i18n';
import { useApp } from '../state/AppContext';
import { formatDistance, sortByDistance, compassPoint } from '../domain/geo';
import { CATEGORY_GLYPHS, type CategoryKey } from '../domain/categories';
import {
  addNote,
  getParkingNote,
  listNotes,
  PARKING_MARKER,
  updateNote,
} from '../db/repositories';
import {
  ensureForegroundPermission,
  getCurrentPosition,
  watchPosition,
  type Unsubscribe,
} from '../services/location';
import type { LatLng, Note } from '../domain/types';
import type { RootStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function NearbyScreen() {
  const navigation = useNavigation<Nav>();
  const { units, decimalComma, locale, dataVersion, notifyDataChanged } = useApp();
  const [position, setPosition] = useState<LatLng | null>(null);
  const [denied, setDenied] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const unsubRef = useRef<Unsubscribe | null>(null);

  const loadNotes = useCallback(async () => {
    setNotes(await listNotes());
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadNotes();
    }, [loadNotes, dataVersion]),
  );

  useEffect(() => {
    let active = true;
    (async () => {
      const granted = await ensureForegroundPermission();
      if (!active) return;
      if (!granted) {
        setDenied(true);
        return;
      }
      setPosition(await getCurrentPosition());
      unsubRef.current = await watchPosition((p) => active && setPosition(p));
    })();
    return () => {
      active = false;
      unsubRef.current?.();
    };
  }, []);

  const sorted = position ? sortByDistance(position, notes) : null;

  async function pinParking() {
    const pos = position ?? (await getCurrentPosition());
    if (!pos) {
      Alert.alert(t('common.error'), t('nearby.noLocation'));
      return;
    }
    const existing = await getParkingNote();
    const payload = {
      title: t('categories.parking'),
      body: `${PARKING_MARKER}\n${new Date().toLocaleString()}`,
      category: 'parking',
      latitude: pos.latitude,
      longitude: pos.longitude,
      reminderRadiusM: null,
    };
    if (existing) {
      await updateNote(existing.id, payload);
      Alert.alert(t('nearby.parkingUpdated'));
    } else {
      await addNote(payload);
      Alert.alert(t('nearby.parkingSaved'));
    }
    notifyDataChanged();
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('nearby.title')}</Text>

      <View style={styles.actions}>
        <View style={{ flex: 1, marginRight: spacing.s }}>
          <PrimaryButton label={t('nearby.pinParking')} onPress={pinParking} />
        </View>
        <Pressable style={styles.newButton} onPress={() => navigation.navigate('NoteEdit')}>
          <Text style={styles.newButtonLabel}>＋</Text>
        </Pressable>
      </View>

      {notes.length === 0 ? (
        <EmptyState message={t('nearby.empty')} />
      ) : denied ? (
        <EmptyState message={t('nearby.noLocation')} />
      ) : !sorted ? (
        <EmptyState message={t('nearby.locating')} />
      ) : (
        <FlatList
          data={sorted}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingBottom: spacing.xl }}
          renderItem={({ item }) => (
            <Pressable
              style={styles.row}
              onPress={() => navigation.navigate('Guide', { noteId: item.id })}
              accessibilityLabel={`${item.title}, ${formatDistance(item.distanceM, units)} ${compassPoint(item.bearingDeg)}`}
            >
              <Text style={styles.glyph}>
                {CATEGORY_GLYPHS[item.category as CategoryKey] ?? '📍'}
              </Text>
              <View style={{ flex: 1, paddingHorizontal: spacing.s }}>
                <Text style={type.body} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={type.caption}>{t(`categories.${item.category}`)}</Text>
              </View>
              <Text style={styles.distance}>
                {formatDistance(item.distanceM, units, decimalComma)}
              </Text>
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
  actions: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.m },
  newButton: {
    width: 52,
    height: 52,
    borderRadius: radii.m,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newButtonLabel: { fontSize: 30, color: colors.accent, lineHeight: 34 },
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
  distance: { ...type.body, fontWeight: '700', color: colors.accent },
});
