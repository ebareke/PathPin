import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Card, PrimaryButton } from '../components/ui';
import { CompassArrow } from '../components/CompassArrow';
import { colors, spacing, type } from '../theme';
import { t } from '../i18n';
import { useApp } from '../state/AppContext';
import { bearingDeg, distanceM, formatDistance } from '../domain/geo';
import { CATEGORY_GLYPHS, type CategoryKey } from '../domain/categories';
import { getNote } from '../db/repositories';
import {
  getCurrentPosition,
  openInSystemMaps,
  watchHeading,
  watchPosition,
  type Unsubscribe,
} from '../services/location';
import type { LatLng, Note } from '../domain/types';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Guide'>;

/** Within this distance the guide switches to the "arrived" state. */
const ARRIVAL_RADIUS_M = 15;

export function GuideScreen({ route, navigation }: Props) {
  const { noteId } = route.params;
  const { units, decimalComma } = useApp();
  const [note, setNote] = useState<Note | null>(null);
  const [position, setPosition] = useState<LatLng | null>(null);
  const [heading, setHeading] = useState(0);
  const subs = useRef<Unsubscribe[]>([]);

  useFocusEffect(
    useCallback(() => {
      getNote(noteId).then((n) => {
        if (!n) navigation.goBack();
        else {
          setNote(n);
          navigation.setOptions({ title: n.title });
        }
      });
    }, [noteId, navigation]),
  );

  useEffect(() => {
    let active = true;
    (async () => {
      setPosition(await getCurrentPosition());
      subs.current.push(await watchPosition((p) => active && setPosition(p)));
      subs.current.push(await watchHeading((h) => active && setHeading(h)));
    })();
    return () => {
      active = false;
      subs.current.forEach((u) => u());
      subs.current = [];
    };
  }, []);

  if (!note) return <View style={styles.container} />;

  const target: LatLng = { latitude: note.latitude, longitude: note.longitude };
  const dist = position ? distanceM(position, target) : null;
  const bearing = position ? bearingDeg(position, target) : 0;
  const arrived = dist !== null && dist <= ARRIVAL_RADIUS_M;

  return (
    <View style={styles.container}>
      <View style={styles.compassWrap}>
        <CompassArrow bearingDeg={bearing} headingDeg={heading} arrived={arrived} size={220} />
        <Text style={styles.distance}>
          {arrived
            ? t('guide.arrived')
            : dist !== null
              ? formatDistance(dist, units, decimalComma)
              : '—'}
        </Text>
        <Text style={type.caption}>{t('guide.compassHint')}</Text>
      </View>

      <Card>
        <View style={styles.noteHead}>
          <Text style={styles.glyph}>
            {CATEGORY_GLYPHS[note.category as CategoryKey] ?? '📍'}
          </Text>
          <Text style={[type.h2, { flex: 1 }]}>{note.title}</Text>
        </View>
        {note.body.trim().length > 0 && !note.body.includes('__pathpin') && (
          <Text style={[type.body, { marginTop: spacing.s }]}>{note.body}</Text>
        )}
      </Card>

      <PrimaryButton
        label={t('guide.openMaps')}
        onPress={() => openInSystemMaps(target, note.title)}
      />
      <Pressable
        style={styles.editLink}
        onPress={() => navigation.navigate('NoteEdit', { noteId: note.id })}
      >
        <Text style={{ color: colors.accent, fontWeight: '600' }}>{t('guide.edit')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.m },
  compassWrap: { alignItems: 'center', paddingVertical: spacing.l },
  distance: { ...type.big, color: colors.accent, marginTop: spacing.m },
  noteHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.s },
  glyph: { fontSize: 26 },
  editLink: { alignItems: 'center', padding: spacing.m },
});
