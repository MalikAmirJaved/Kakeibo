import { FieldError } from '@/components/FieldError';
import { chipClassName } from '@/components/formStyles';
import type { Wallet } from '@/types';
import { Pressable, Text, View } from 'react-native';

type Props = {
  wallets: Wallet[];
  value: number | null;
  onChange: (id: number) => void;
  error?: string;
  label?: string;
};

export function WalletPicker({
  wallets,
  value,
  onChange,
  error,
  label = 'Wallet',
}: Props) {
  return (
    <View className="gap-2">
      <Text className={`text-sm font-medium ${error ? 'text-rose-700' : 'text-stone-700'}`}>
        {label}
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {wallets.map((wallet) => {
          const selected = wallet.id === value;
          return (
            <Pressable
              key={wallet.id}
              onPress={() => onChange(wallet.id)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={wallet.name}
              className={chipClassName(selected, !!error)}
            >
              <Text className={`text-sm ${selected ? 'text-white' : 'text-stone-800'}`}>
                {wallet.name}
                {wallet.is_main === 1 ? ' · overall' : ''}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <FieldError message={error} />
    </View>
  );
}
