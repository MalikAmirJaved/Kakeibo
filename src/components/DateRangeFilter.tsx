import { defaultMonthDateRange, formatDateLabel, parseDate, toISODate } from '@/utils/dates';

import DateTimePicker, {
  DateTimePickerAndroid,
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Modal, Platform, Pressable, Text, View } from 'react-native';

type Props = {
  from: string;
  to: string;
  onChange: (next: { from: string; to: string }) => void;
};

type Which = 'from' | 'to';

function normalizeRange(from: string, to: string): { from: string; to: string } {
  if (from <= to) return { from, to };
  return { from: to, to: from };
}

export function DateRangeFilter({ from, to, onChange }: Props) {
  const [iosWhich, setIosWhich] = useState<Which | null>(null);
  const [iosDraft, setIosDraft] = useState(new Date());

  const apply = (which: Which, picked: Date) => {
    const iso = toISODate(picked);
    if (which === 'from') onChange(normalizeRange(iso, to));
    else onChange(normalizeRange(from, iso));
  };

  const openPicker = (which: Which) => {
    const current = parseDate(which === 'from' ? from : to);
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: current,
        mode: 'date',
        onChange: (event: DateTimePickerEvent, date?: Date) => {
          if (event.type !== 'set' || !date) return;
          apply(which, date);
        },
      });
      return;
    }
    setIosDraft(current);
    setIosWhich(which);
  };

  const thisMonth = defaultMonthDateRange();
  const isThisMonth = from === thisMonth.from && to === thisMonth.to;

  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between gap-2">
        <Text className="text-sm font-medium text-stone-700">Date range</Text>
        {!isThisMonth ? (
          <Pressable
            onPress={() => onChange(defaultMonthDateRange())}
            accessibilityRole="button"
            accessibilityLabel="Reset to this month"
          >
            <Text className="text-sm font-medium text-stone-500">This month</Text>
          </Pressable>
        ) : null}
      </View>
      <View className="flex-row gap-2">
        <Pressable
          onPress={() => openPicker('from')}
          accessibilityRole="button"
          accessibilityLabel={`From date ${formatDateLabel(from)}`}
          className="min-h-11 flex-1 justify-center rounded-xl border border-stone-300 bg-white px-3 py-2.5"
        >
          <Text className="text-xs text-stone-500">From</Text>
          <Text className="mt-0.5 text-sm font-medium text-stone-900">{formatDateLabel(from)}</Text>
        </Pressable>
        <Pressable
          onPress={() => openPicker('to')}
          accessibilityRole="button"
          accessibilityLabel={`To date ${formatDateLabel(to)}`}
          className="min-h-11 flex-1 justify-center rounded-xl border border-stone-300 bg-white px-3 py-2.5"
        >
          <Text className="text-xs text-stone-500">To</Text>
          <Text className="mt-0.5 text-sm font-medium text-stone-900">{formatDateLabel(to)}</Text>
        </Pressable>
      </View>

      {Platform.OS === 'ios' && iosWhich ? (
        <Modal transparent animationType="fade" visible onRequestClose={() => setIosWhich(null)}>
          <Pressable className="flex-1 justify-end bg-black/40" onPress={() => setIosWhich(null)}>
            <Pressable
              className="rounded-t-3xl bg-stone-100 px-4 pb-8 pt-4"
              onPress={(event) => event.stopPropagation()}
            >
              <View className="mb-3 flex-row items-center justify-between">
                <Text className="text-base font-semibold text-stone-900">
                  {iosWhich === 'from' ? 'From date' : 'To date'}
                </Text>
                <Pressable
                  onPress={() => {
                    apply(iosWhich, iosDraft);
                    setIosWhich(null);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Done"
                  className="rounded-lg bg-stone-900 px-3 py-2"
                >
                  <Text className="text-sm font-medium text-white">Done</Text>
                </Pressable>
              </View>
              <DateTimePicker
                value={iosDraft}
                mode="date"
                display="inline"
                onChange={(_event, date) => {
                  if (date) setIosDraft(date);
                }}
              />
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}
    </View>
  );
}
