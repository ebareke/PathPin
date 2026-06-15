import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PrimaryButton } from '../components/ui';
import { colors, radii, spacing, type } from '../theme';
import { t } from '../i18n';
import { useApp } from '../state/AppContext';
import {
  CATEGORY_GLYPHS,
  CATEGORY_KEYS,
  suggestCategory,
  type CategoryKey,
} from '../domain/categories';
import { addNote, deleteNote, getNote, updateNote } from '../db/repositories';
import { getCurrentPosition, ensureForegroundPermission } from '../services/location';
import { ensureGeofencePermissions, syncGeofences } from '../services/geofence';
import { isSpeechAvailable, startDictation, type SpeechSession } from '../services/speech';
import type { LatLng } from '../domain/types';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'NoteEdit'>;

const RADIUS_OPTIONS = [50, 100, 200, 500];

export function NoteEditScreen({ route, navigation }: Props) {
  const { noteId, presetCategory } = route.params ?? {};
  const { locale, notifyDataChanged } = useApp();
  const editing = noteId !== undefined;

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState<CategoryKey>((presetCategory as CategoryKey) ?? 'other');
  const [categoryTouched, setCategoryTouched] = useState(!!presetCategory);
  const [location, setLocation] = useState<LatLng | null>(null);
  const [reminderRadius, setReminderRadius] = useState<number | null>(null);
  const [dictating, setDictating] = useState(false);
  const speechRef = useRef<SpeechSession | null>(null);
  const speechReady = isSpeechAvailable();

  useFocusEffect(
    useCallback(() => {
      navigation.setOptions({ title: editing ? t('edit.titleEdit') : t('edit.titleNew') });
      if (editing) {
        getNote(noteId).then((n) => {
          if (!n) return;
          setTitle(n.title);
          setBody(n.body.includes('__pathpin') ? '' : n.body);
          setCategory(n.category as CategoryKey);
          setCategoryTouched(true);
          setLocation({ latitude: n.latitude, longitude: n.longitude });
          setReminderRadius(n.reminderRadiusM);
        });
      }
    }, [editing, noteId, navigation]),
  );

  // Auto-suggest a category from the title/body while the user hasn't picked one.
  useEffect(() => {
    if (categoryTouched) return;
    const text = `${title} ${body}`.trim();
    if (text.length >= 3) setCategory(suggestCategory(text));
  }, [title, body, categoryTouched]);

  // Prefill location with the current position for new notes.
  useEffect(() => {
    if (!editing) {
      (async () => {
        if (await ensureForegroundPermission()) {
          setLocation(await getCurrentPosition());
        }
      })();
    }
  }, [editing]);

  async function useCurrentLocation() {
    if (!(await ensureForegroundPermission())) {
      Alert.alert(t('common.error'), t('edit.permissionDenied'));
      return;
    }
    const pos = await getCurrentPosition();
    if (pos) setLocation(pos);
  }

  async function toggleReminder(radius: number) {
    if (reminderRadius === radius) {
      setReminderRadius(null);
      return;
    }
    if (!(await ensureGeofencePermissions())) {
      Alert.alert(t('common.error'), t('edit.reminderPermissionDenied'));
      return;
    }
    setReminderRadius(radius);
  }

  async function toggleDictation() {
    if (dictating) {
      speechRef.current?.stop();
      return;
    }
    const session = await startDictation(
      locale,
      (transcript) => setBody(transcript),
      () => {
        setDictating(false);
        speechRef.current = null;
      },
    );
    if (session) {
      speechRef.current = session;
      setDictating(true);
    } else {
      Alert.alert(t('common.error'), t('edit.permissionDenied'));
    }
  }

  async function save() {
    if (!title.trim()) {
      Alert.alert(t('common.error'), t('edit.missingTitle'));
      return;
    }
    let pos = location;
    if (!pos) {
      pos = await getCurrentPosition();
      if (!pos) {
        Alert.alert(t('common.error'), t('edit.locationMissing'));
        return;
      }
    }
    const payload = {
      title,
      body,
      category,
      latitude: pos.latitude,
      longitude: pos.longitude,
      reminderRadiusM: reminderRadius,
    };
    if (editing) await updateNote(noteId, payload);
    else await addNote(payload);
    await syncGeofences();
    notifyDataChanged();
    Alert.alert(t('edit.saved'));
    navigation.goBack();
  }

  function confirmDelete() {
    Alert.alert(t('edit.deleteConfirmTitle'), t('edit.deleteConfirmBody'), [
      { text: t('edit.cancel'), style: 'cancel' },
      {
        text: t('edit.confirmDelete'),
        style: 'destructive',
        onPress: async () => {
          if (editing) await deleteNote(noteId);
          await syncGeofences();
          notifyDataChanged();
          navigation.goBack();
        },
      },
    ]);
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.label}>{t('edit.fieldTitle')}</Text>
      <TextInput
        style={styles.input}
        value={title}
        onChangeText={setTitle}
        placeholder={t('edit.titlePlaceholder')}
        placeholderTextColor={colors.textMuted}
      />

      <View style={styles.bodyHead}>
        <Text style={styles.label}>{t('edit.fieldBody')}</Text>
        {speechReady && (
          <Pressable onPress={toggleDictation}>
            <Text style={[styles.voice, dictating && { color: colors.danger }]}>
              {dictating ? t('edit.voiceStop') : t('edit.voice')}
            </Text>
          </Pressable>
        )}
      </View>
      <TextInput
        style={[styles.input, styles.multiline]}
        value={body}
        onChangeText={setBody}
        placeholder={t('edit.bodyPlaceholder')}
        placeholderTextColor={colors.textMuted}
        multiline
      />
      {!speechReady && (
        <Text style={[type.caption, { marginTop: 4 }]}>{t('edit.voiceUnavailable')}</Text>
      )}

      <Text style={styles.label}>{t('edit.category')}</Text>
      <View style={styles.chips}>
        {CATEGORY_KEYS.map((k) => (
          <Pressable
            key={k}
            style={[styles.chip, category === k && styles.chipActive]}
            onPress={() => {
              setCategory(k);
              setCategoryTouched(true);
            }}
          >
            <Text style={[styles.chipLabel, category === k && styles.chipLabelActive]}>
              {CATEGORY_GLYPHS[k]} {t(`categories.${k}`)}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>{t('edit.location')}</Text>
      <Text style={[type.caption, { marginBottom: spacing.s }]}>
        {location
          ? t('edit.locationSet', {
              lat: location.latitude.toFixed(5),
              lng: location.longitude.toFixed(5),
            })
          : t('edit.locationMissing')}
      </Text>
      <PrimaryButton label={t('edit.useCurrent')} onPress={useCurrentLocation} variant="ghost" />

      <Text style={styles.label}>{t('edit.reminder')}</Text>
      <Text style={[type.caption, { marginBottom: spacing.s }]}>{t('edit.reminderHint')}</Text>
      <View style={styles.chips}>
        {RADIUS_OPTIONS.map((r) => (
          <Pressable
            key={r}
            style={[styles.chip, reminderRadius === r && styles.chipActive]}
            onPress={() => toggleReminder(r)}
          >
            <Text style={[styles.chipLabel, reminderRadius === r && styles.chipLabelActive]}>
              {r} m
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={{ height: spacing.m }} />
      <PrimaryButton label={t('edit.save')} onPress={save} />
      {editing && (
        <PrimaryButton label={t('edit.delete')} onPress={confirmDelete} variant="danger" />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.m, paddingBottom: spacing.xl },
  label: { ...type.caption, marginTop: spacing.m, marginBottom: 4 },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.s,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
  },
  multiline: { minHeight: 90, textAlignVertical: 'top' },
  bodyHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  voice: { color: colors.accent, fontWeight: '600', fontSize: 15 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: colors.surface,
  },
  chipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipLabel: { fontSize: 13, color: colors.text },
  chipLabelActive: { color: '#FFF', fontWeight: '600' },
});
