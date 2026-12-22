import * as LocalAuthentication from 'expo-local-authentication';

export async function canUseDeviceLock(): Promise<boolean> {
  const level = await LocalAuthentication.getEnrolledLevelAsync();
  return level !== LocalAuthentication.SecurityLevel.NONE;
}

export async function promptDeviceUnlock(promptMessage = 'Unlock Kakeibo'): Promise<boolean> {
  const enrolled = await canUseDeviceLock();
  if (!enrolled) {
    throw new Error('Set a PIN, pattern, fingerprint, or face lock in phone settings first.');
  }

  const result = await LocalAuthentication.authenticateAsync({
    promptMessage,
    promptSubtitle: 'Use fingerprint, face, PIN, or pattern',
    promptDescription: 'Unlock with your phone lock',
    cancelLabel: 'Cancel',
    disableDeviceFallback: false,
    biometricsSecurityLevel: 'weak',
  });

  return result.success;
}
