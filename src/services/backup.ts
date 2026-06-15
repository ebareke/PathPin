/**
 * Encrypted local backup (export/import). Crypto lives in envelope.ts
 * (pure, unit-tested); this module wires it to the filesystem, share
 * sheet, document picker, and database.
 */
import * as Crypto from 'expo-crypto';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { decryptEnvelope, encryptEnvelope, EnvelopeError } from './envelope';
import {
  dumpAllData,
  isValidBackupPayload,
  restoreAllData,
} from '../db/repositories';

export class BackupError extends Error {
  constructor(public code: 'BAD_FORMAT' | 'BAD_PASSPHRASE' | 'BAD_PAYLOAD') {
    super(code);
  }
}

/** Export all data as an encrypted file and open the OS share sheet. */
export async function exportEncryptedBackup(passphrase: string): Promise<void> {
  const payload = await dumpAllData();
  const envelope = encryptEnvelope(JSON.stringify(payload), passphrase, (n) =>
    Crypto.getRandomBytes(n),
  );

  const stamp = new Date().toISOString().slice(0, 10);
  const file = new File(Paths.cache, `pathpin-backup-${stamp}.ppnbak`);
  if (file.exists) file.delete();
  file.create();
  file.write(envelope);

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, {
      mimeType: 'application/json',
      dialogTitle: 'PathPin backup',
    });
  }
}

/** Pick a backup file, decrypt, validate, and REPLACE local data. */
export async function importEncryptedBackup(passphrase: string): Promise<boolean> {
  const picked = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
  if (picked.canceled || !picked.assets?.length) return false;

  const file = new File(picked.assets[0].uri);
  const envelopeJson = await file.text();

  let json: string;
  try {
    json = decryptEnvelope(envelopeJson, passphrase);
  } catch (e) {
    if (e instanceof EnvelopeError) throw new BackupError(e.code);
    throw e;
  }

  let payload: unknown;
  try {
    payload = JSON.parse(json);
  } catch {
    throw new BackupError('BAD_PAYLOAD');
  }
  if (!isValidBackupPayload(payload)) {
    throw new BackupError('BAD_PAYLOAD');
  }

  await restoreAllData(payload);
  return true;
}
