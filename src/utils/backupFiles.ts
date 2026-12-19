import { buildBackupPayload, parseBackupPayload, restoreBackupPayload } from '@/db/backup';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { format } from 'date-fns';

export async function exportBackupFile(): Promise<void> {
  const payload = await buildBackupPayload();
  const json = JSON.stringify(payload, null, 2);
  const stamp = format(new Date(), 'yyyyMMdd-HHmm');
  const dir = FileSystem.cacheDirectory;
  if (!dir) throw new Error('No cache directory available on this device.');

  const uri = `${dir}kakeibo-backup-${stamp}.json`;
  await FileSystem.writeAsStringAsync(uri, json, { encoding: 'utf8' });


  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    throw new Error('Sharing is not available on this device.');
  }

  await Sharing.shareAsync(uri, {
    mimeType: 'application/json',
    dialogTitle: 'Export Kakeibo backup',
    UTI: 'public.json',
  });
}

export async function importBackupFile(): Promise<'canceled' | 'imported'> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/json', 'text/plain'],
    copyToCacheDirectory: true,
    multiple: false,
  });

  if (result.canceled || !result.assets?.[0]?.uri) {
    return 'canceled';
  }

  const raw = await FileSystem.readAsStringAsync(result.assets[0].uri, {
    encoding: 'utf8',
  });

  const payload = parseBackupPayload(raw);
  await restoreBackupPayload(payload);
  return 'imported';
}
