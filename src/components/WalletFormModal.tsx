import { BottomSheet } from '@/components/BottomSheet';
import { FieldError } from '@/components/FieldError';
import { inputClassName } from '@/components/formStyles';
import { validateRequired } from '@/utils/validation';
import { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, Text, TextInput, View } from 'react-native';

type Props = {
  visible: boolean;
  mode: 'add' | 'edit';
  initialName?: string;
  onClose: () => void;
  onSubmit: (name: string) => Promise<void>;
  onDelete?: () => void;
  closable?: boolean;
  canDelete?: boolean;
};

export function WalletFormModal({
  visible,
  mode,
  initialName = '',
  onClose,
  onSubmit,
  onDelete,
  closable = true,
  canDelete = true,
}: Props) {
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setName(initialName);
    setNameError(undefined);
    setSaving(false);
  }, [visible, initialName]);

  const save = async () => {
    const result = validateRequired(name, 'Name');
    if (result !== true) {
      setNameError(result);
      return;
    }
    try {
      setSaving(true);
      await onSubmit(name.trim());
      if (closable) onClose();
    } catch (error) {
      Alert.alert('Could not save', error instanceof Error ? error.message : 'Try again.');
    } finally {
      setSaving(false);
    }
  };

  const dismiss = () => {
    if (closable) onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={dismiss}
      statusBarTranslucent
    >
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <BottomSheet
          title={mode === 'add' ? 'New wallet' : 'Edit wallet'}
          subtitle={closable ? 'Connected to Main' : 'Add a wallet to start logging'}
          onClose={dismiss}
          closable={closable}
        >
          <View className="gap-2">
            <Text className={`text-sm font-medium ${nameError ? 'text-rose-700' : 'text-stone-700'}`}>
              Name
            </Text>
            <TextInput
              className={inputClassName(!!nameError)}
              placeholder="e.g. Cash"
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (nameError) setNameError(undefined);
              }}
              editable
              showSoftInputOnFocus
              accessibilityLabel="Wallet name"
            />
            <FieldError message={nameError} />
          </View>

          <Pressable
            onPress={() => void save()}
            disabled={saving}
            accessibilityRole="button"
            accessibilityLabel={mode === 'add' ? 'Add wallet' : 'Save wallet'}
            className="min-h-12 items-center justify-center rounded-2xl bg-stone-900 py-4"
          >
            <Text className="text-base font-semibold text-white">
              {saving ? 'Saving…' : mode === 'add' ? 'Add wallet' : 'Save changes'}
            </Text>
          </Pressable>

          {mode === 'edit' && onDelete && canDelete ? (
            <Pressable
              onPress={onDelete}
              accessibilityRole="button"
              accessibilityLabel="Delete wallet"
              className="min-h-12 items-center justify-center rounded-2xl border border-rose-300 py-4"
            >
              <Text className="text-base font-semibold text-rose-700">Delete wallet</Text>
            </Pressable>
          ) : null}
        </BottomSheet>
      </View>
    </Modal>
  );
}
