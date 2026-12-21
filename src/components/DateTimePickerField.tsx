import { FieldError } from '@/components/FieldError';
import { formatEntryWhen, parseDate, toDateTime } from '@/utils/dates';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  setHours,
  setMinutes,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  error?: string;
};

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5);

function toSafeDate(value: string): Date {
  if (!value.trim()) return new Date();
  const parsed = parseDate(value);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

function to12HourParts(date: Date) {
  const hours24 = date.getHours();
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hour12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const minute = Math.round(date.getMinutes() / 5) * 5;
  return {
    hour12,
    minute: minute === 60 ? 0 : minute,
    period: period as 'AM' | 'PM',
  };
}

function from12HourParts(base: Date, hour12: number, minute: number, period: 'AM' | 'PM') {
  let hours24 = hour12 % 12;
  if (period === 'PM') hours24 += 12;
  return setMinutes(setHours(base, hours24), minute);
}

export function DateTimePickerField({
  value,
  onChange,
  label = 'Date & time',
  error,
}: Props) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'date' | 'time'>('date');
  const [visibleMonth, setVisibleMonth] = useState(startOfMonth(toSafeDate(value)));
  const [draft, setDraft] = useState(toSafeDate(value));

  const timeParts = to12HourParts(draft);

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(visibleMonth));
    const end = endOfWeek(endOfMonth(visibleMonth));
    return eachDayOfInterval({ start, end });
  }, [visibleMonth]);

  const openPicker = () => {
    const current = toSafeDate(value);
    setDraft(current);
    setVisibleMonth(startOfMonth(current));
    setMode('date');
    setOpen(true);
  };

  const closePicker = () => {
    setOpen(false);
    setMode('date');
  };

  const onContinue = () => {
    if (mode === 'date') {
      setMode('time');
      return;
    }
    onChange(toDateTime(draft));
    closePicker();
  };

  const setTime = (next: { hour12?: number; minute?: number; period?: 'AM' | 'PM' }) => {
    const parts = {
      hour12: next.hour12 ?? timeParts.hour12,
      minute: next.minute ?? timeParts.minute,
      period: next.period ?? timeParts.period,
    };
    setDraft(from12HourParts(draft, parts.hour12, parts.minute, parts.period));
  };

  return (
    <View className="gap-2">
      <Text className={`text-sm font-medium ${error ? 'text-rose-700' : 'text-stone-700'}`}>
        {label}
      </Text>
      <Pressable
        onPress={openPicker}
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${formatEntryWhen(value || toDateTime())}`}
        className={`min-h-12 justify-center rounded-xl bg-white px-4 py-3 active:bg-stone-50 ${
          error ? 'border-2 border-rose-500' : 'border border-stone-300'
        }`}
      >
        <Text className="text-base text-stone-900">
          {formatEntryWhen(value || toDateTime())}
        </Text>
        <Text className="mt-0.5 text-xs text-stone-500">Tap to change date, then time</Text>
      </Pressable>
      <FieldError message={error} />

      <Modal visible={open} transparent animationType="fade" onRequestClose={closePicker}>
        <View style={styles.backdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={closePicker}
            accessibilityLabel="Dismiss"
          />
          <View
            style={[
              styles.sheet,
              {
                paddingBottom: Math.max(insets.bottom, 16),
                maxHeight: windowHeight * 0.9,
              },
            ]}
            className="bg-white"
          >
            <View className="items-center pb-2 pt-2">
              <View className="h-1 w-10 rounded-full bg-stone-300" />
            </View>

            <View className="flex-row items-center justify-between px-4 pb-3">
              <Pressable
                onPress={closePicker}
                accessibilityRole="button"
                accessibilityLabel="Cancel"
                className="min-h-11 justify-center px-1"
              >
                <Text className="text-base font-medium text-stone-500">Cancel</Text>
              </Pressable>
              <Text className="text-base font-semibold text-stone-900">
                {mode === 'date' ? 'Select date' : 'Select time'}
              </Text>
              <Pressable
                onPress={onContinue}
                accessibilityRole="button"
                accessibilityLabel={mode === 'date' ? 'Next' : 'Done'}
                className="min-h-11 justify-center px-1"
              >
                <Text className="text-base font-semibold text-stone-900">
                  {mode === 'date' ? 'Next' : 'Done'}
                </Text>
              </Pressable>
            </View>

            {mode === 'date' ? (
              <View className="px-3 pb-4">
                <View className="mb-3 flex-row items-center justify-between px-1">
                  <Pressable
                    onPress={() => setVisibleMonth((month) => addMonths(month, -1))}
                    accessibilityRole="button"
                    accessibilityLabel="Previous month"
                    className="min-h-11 min-w-11 items-center justify-center rounded-xl bg-stone-100"
                  >
                    <Text className="text-lg font-semibold text-stone-800">‹</Text>
                  </Pressable>
                  <Text className="text-lg font-semibold text-stone-900">
                    {format(visibleMonth, 'MMMM yyyy')}
                  </Text>
                  <Pressable
                    onPress={() => setVisibleMonth((month) => addMonths(month, 1))}
                    accessibilityRole="button"
                    accessibilityLabel="Next month"
                    className="min-h-11 min-w-11 items-center justify-center rounded-xl bg-stone-100"
                  >
                    <Text className="text-lg font-semibold text-stone-800">›</Text>
                  </Pressable>
                </View>

                <View className="mb-2 flex-row">
                  {WEEKDAYS.map((day) => (
                    <View key={day} className="flex-1 items-center py-2">
                      <Text className="text-xs font-semibold uppercase text-stone-400">{day}</Text>
                    </View>
                  ))}
                </View>

                <View className="flex-row flex-wrap">
                  {days.map((day) => {
                    const inMonth = isSameMonth(day, visibleMonth);
                    const selected = isSameDay(day, draft);
                    return (
                      <Pressable
                        key={day.toISOString()}
                        onPress={() => {
                          const next = new Date(draft);
                          next.setFullYear(day.getFullYear(), day.getMonth(), day.getDate());
                          setDraft(next);
                        }}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        style={styles.dayCell}
                        className="items-center justify-center py-1"
                      >
                        <View
                          className={`h-11 w-11 items-center justify-center rounded-full ${
                            selected ? 'bg-stone-900' : ''
                          }`}
                        >
                          <Text
                            className={`text-base ${
                              selected
                                ? 'font-semibold text-white'
                                : inMonth
                                  ? 'text-stone-900'
                                  : 'text-stone-300'
                            }`}
                          >
                            {format(day, 'd')}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : (
              <View className="gap-4 px-4 pb-4">
                <Text className="text-center text-sm text-stone-500">
                  {format(draft, 'EEE, MMM d')} · pick hour and minutes
                </Text>
                <View className="flex-row gap-3">
                  <Wheel
                    label="Hour"
                    values={HOURS}
                    selected={timeParts.hour12}
                    onChange={(hour12) => setTime({ hour12 })}
                  />
                  <Wheel
                    label="Min"
                    values={MINUTES}
                    selected={timeParts.minute}
                    formatValue={(n) => String(n).padStart(2, '0')}
                    onChange={(minute) => setTime({ minute })}
                  />
                  <Wheel
                    label="Period"
                    values={['AM', 'PM']}
                    selected={timeParts.period}
                    onChange={(period) => setTime({ period: period as 'AM' | 'PM' })}
                  />
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

function Wheel<T extends string | number>({
  label,
  values,
  selected,
  onChange,
  formatValue,
}: {
  label: string;
  values: readonly T[];
  selected: T;
  onChange: (value: T) => void;
  formatValue?: (value: T) => string;
}) {
  return (
    <View className="flex-1 gap-2">
      <Text className="text-center text-xs font-semibold uppercase text-stone-400">{label}</Text>
      <ScrollView
        style={styles.wheel}
        contentContainerStyle={styles.wheelContent}
        showsVerticalScrollIndicator={false}
      >
        {values.map((item) => {
          const isSelected = item === selected;
          return (
            <Pressable
              key={String(item)}
              onPress={() => onChange(item)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              className={`mb-2 min-h-12 items-center justify-center rounded-xl ${
                isSelected ? 'bg-stone-900' : 'bg-stone-100'
              }`}
            >
              <Text
                className={`text-lg font-semibold ${isSelected ? 'text-white' : 'text-stone-800'}`}
              >
                {formatValue ? formatValue(item) : String(item)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  sheet: {
    width: '100%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  dayCell: {
    width: '14.2857%',
  },
  wheel: {
    maxHeight: 280,
  },
  wheelContent: {
    paddingVertical: 4,
  },
});
