import { listMonthOptions, monthKey, monthLabel } from '@/utils/dates';
import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  value: Date;
  onChange: (month: Date) => void;
};

export function MonthFilter({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const options = useMemo(() => listMonthOptions(), []);
  const selectedKey = monthKey(value);

  const pick = (month: Date) => {
    onChange(month);
    setOpen(false);
  };

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`Filter by month, ${monthLabel(value)}`}
        className="min-h-11 flex-row items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2"
      >
        <Text className="text-sm font-medium text-stone-900">{monthLabel(value)}</Text>
        <Text className="text-xs text-stone-400">▾</Text>
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}
      >
        <View className="flex-1 justify-end">
          <Pressable
            className="absolute inset-0 bg-black/45"
            onPress={() => setOpen(false)}
            accessibilityLabel="Dismiss month filter"
          />
          <View
            className="max-h-[70%] rounded-t-3xl bg-stone-100"
            style={{ paddingBottom: Math.max(insets.bottom, 16) }}
          >
            <View className="items-center pb-2 pt-3">
              <View className="h-1 w-10 rounded-full bg-stone-300" />
            </View>
            <View className="flex-row items-center justify-between px-4 pb-3">
              <Text className="text-xl font-bold text-stone-900">Filter by month</Text>
              <Pressable
                onPress={() => setOpen(false)}
                accessibilityRole="button"
                accessibilityLabel="Close"
                className="rounded-lg bg-white px-3 py-2"
              >
                <Text className="text-sm font-medium text-stone-800">Close</Text>
              </Pressable>
            </View>

            <FlatList
              data={options}
              keyExtractor={(item) => monthKey(item)}
              initialScrollIndex={Math.max(0, options.findIndex((m) => monthKey(m) === selectedKey))}
              getItemLayout={(_, index) => ({ length: 52, offset: 52 * index, index })}
              renderItem={({ item }) => {
                const selected = monthKey(item) === selectedKey;
                return (
                  <Pressable
                    onPress={() => pick(item)}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    className={`mx-4 mb-2 min-h-[48px] justify-center rounded-xl px-4 ${
                      selected ? 'bg-stone-900' : 'bg-white'
                    }`}
                  >
                    <Text
                      className={`text-base font-medium ${selected ? 'text-white' : 'text-stone-900'}`}
                    >
                      {monthLabel(item)}
                    </Text>
                  </Pressable>
                );
              }}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}
