import React, { useCallback, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import Constants from 'expo-constants';
import { useFocusEffect } from '@react-navigation/native';
import { Card, PrimaryButton, SectionTitle } from '../components/ui';
import { colors, radii, spacing, type } from '../theme';
import { t } from '../i18n';
import { useApp } from '../state/AppContext';
import { exportEncryptedBackup, importEncryptedBackup, BackupError } from '../services/backup';
import { listNotes } from '../db/repositories';
import { syncGeofences } from '../services/geofence';
import type { AppSettings } from '../services/settings';

type PassphraseMode = 'export' | 'import' | null;

const LANGUAGES: [AppSettings['language'], string][] = [
  ['system', '⚙︎'],
  ['en', 'English'],
  ['fr', 'Français'],
  ['es', 'Español'],
  ['de', 'Deutsch'],
  ['nl', 'Nederlands'],
  ['zh', '中文'],
];

export function SettingsScreen() {
  const { settings, updateSettings, notifyDataChanged } = useApp();
  const [passphraseMode, setPassphraseMode] = useState<PassphraseMode>(null);
  const [passphrase, setPassphrase] = useState('');
  const [busy, setBusy] = useState(false);
  const [count, setCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      listNotes().then((n) => setCount(n.length));
    }, []),
  );

  async function toggleBiometric(value: boolean) {
    if (value) {
      const level = await LocalAuthentication.getEnrolledLevelAsync();
      if (level === LocalAuthentication.SecurityLevel.NONE) {
        Alert.alert(t('common.error'), t('settings.biometricUnavailable'));
        return;
      }
      const result = await LocalAuthentication.authenticateAsync({ promptMessage: t('lock.prompt') });
      if (!result.success) return;
    }
    await updateSettings({ biometricLock: value });
  }

  async function confirmPassphrase() {
    if (passphrase.length < 8) {
      Alert.alert(t('common.error'), t('settings.passphraseTooShort'));
      return;
    }
    const mode = passphraseMode;
    setPassphraseMode(null);
    setBusy(true);
    try {
      if (mode === 'export') {
        await exportEncryptedBackup(passphrase);
        Alert.alert(t('settings.exportDone'));
      } else if (mode === 'import') {
        const done = await importEncryptedBackup(passphrase);
        if (done) {
          await syncGeofences();
          notifyDataChanged();
          listNotes().then((n) => setCount(n.length));
          Alert.alert(t('settings.importDone'));
        }
      }
    } catch (e) {
      if (e instanceof BackupError && e.code === 'BAD_PASSPHRASE') {
        Alert.alert(t('common.error'), t('settings.importBadPass'));
      } else {
        Alert.alert(t('common.error'), t('settings.importBadFile'));
      }
    } finally {
      setPassphrase('');
      setBusy(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{t('settings.title')}</Text>

      <SectionTitle>{t('settings.language')}</SectionTitle>
      <Card>
        <View style={styles.wrapRow}>
          {LANGUAGES.map(([value, label]) => (
            <Pressable
              key={value}
              style={[styles.chip, settings.language === value && styles.chipActive]}
              onPress={() => updateSettings({ language: value })}
            >
              <Text style={[styles.chipLabel, settings.language === value && styles.chipLabelActive]}>
                {value === 'system' ? `${label} ${t('settings.languageSystem')}` : label}
              </Text>
            </Pressable>
          ))}
        </View>
      </Card>

      <SectionTitle>{t('settings.units')}</SectionTitle>
      <Card>
        <View style={styles.wrapRow}>
          {(
            [
              ['system', t('settings.unitsSystem')],
              ['metric', t('settings.unitsMetric')],
              ['imperial', t('settings.unitsImperial')],
            ] as const
          ).map(([value, label]) => (
            <Pressable
              key={value}
              style={[styles.chip, settings.units === value && styles.chipActive]}
              onPress={() => updateSettings({ units: value })}
            >
              <Text style={[styles.chipLabel, settings.units === value && styles.chipLabelActive]}>
                {label}
              </Text>
            </Pressable>
          ))}
        </View>
      </Card>

      <SectionTitle>{t('settings.security')}</SectionTitle>
      <Card>
        <View style={styles.switchRow}>
          <View style={{ flex: 1, paddingRight: spacing.m }}>
            <Text style={type.body}>{t('settings.biometricLock')}</Text>
            <Text style={type.caption}>{t('settings.biometricHint')}</Text>
          </View>
          <Switch
            value={settings.biometricLock}
            onValueChange={toggleBiometric}
            trackColor={{ true: colors.accent }}
          />
        </View>
      </Card>

      <SectionTitle>{t('settings.data')}</SectionTitle>
      <Card>
        <Text style={[type.caption, { marginBottom: spacing.s }]}>
          {t('settings.stats', { count })}
        </Text>
        <PrimaryButton
          label={t('settings.exportBackup')}
          onPress={() => setPassphraseMode('export')}
          disabled={busy}
        />
        <PrimaryButton
          label={t('settings.importBackup')}
          onPress={() => setPassphraseMode('import')}
          disabled={busy}
          variant="ghost"
        />
        <Text style={[type.caption, { color: colors.warning }]}>
          {t('settings.importWarning')}
        </Text>
      </Card>

      <SectionTitle>{t('settings.about')}</SectionTitle>
      <Card>
        <Text style={[type.body, { fontWeight: '600', marginBottom: 4 }]}>
          {t('settings.aboutPrivacy')}
        </Text>
        <Text style={[type.caption, { lineHeight: 20 }]}>{t('settings.aboutPrivacyBody')}</Text>
        <Text style={[type.caption, { marginTop: spacing.m }]}>
          {t('settings.version')} {Constants.expoConfig?.version ?? '1.0.0'}
        </Text>
      </Card>

      <Modal visible={passphraseMode !== null} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={type.h2}>{t('settings.passphraseTitle')}</Text>
            <Text style={[type.caption, { marginVertical: spacing.s }]}>
              {passphraseMode === 'export'
                ? t('settings.passphraseExport')
                : t('settings.passphraseImport')}
            </Text>
            <TextInput
              style={styles.input}
              value={passphrase}
              onChangeText={setPassphrase}
              secureTextEntry
              autoFocus
              autoCapitalize="none"
            />
            <View style={styles.modalButtons}>
              <Pressable
                style={styles.modalButton}
                onPress={() => {
                  setPassphraseMode(null);
                  setPassphrase('');
                }}
              >
                <Text style={{ color: colors.textMuted, fontWeight: '600' }}>
                  {t('settings.cancel')}
                </Text>
              </Pressable>
              <Pressable style={styles.modalButton} onPress={confirmPassphrase}>
                <Text style={{ color: colors.accent, fontWeight: '700' }}>
                  {t('settings.continue')}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.m, paddingBottom: spacing.xl },
  title: { ...type.title, marginBottom: spacing.m },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.s },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.s,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  chipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipLabel: { fontSize: 14, color: colors.text },
  chipLabelActive: { color: '#FFF', fontWeight: '600' },
  switchRow: { flexDirection: 'row', alignItems: 'center' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: spacing.l,
  },
  modalCard: { backgroundColor: colors.surface, borderRadius: radii.l, padding: spacing.l },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.s,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.text,
  },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.l, marginTop: spacing.m },
  modalButton: { paddingVertical: 8, paddingHorizontal: 4 },
});
