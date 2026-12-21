import { FieldError } from '@/components/FieldError';
import { formatEntryWhen, parseDate, toDateTime } from '@/utils/dates';
import DateTimePicker, {
  DateTimePickerAndroid,
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import { useMemo, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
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

function toSafeDate(value: string): Date {
  if (!value.trim()) return new Date();
  const parsed = parseDate(value);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export function DateTimePickerField({
  value,
  onChange,
  label = 'Date & time',
  error,
}: Props) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [iosTimeOpen, setIosTimeOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(startOfMonth(toSafeDate(value)));
  const [draft, setDraft] = useState(toSafeDate(value));

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(visibleMonth));
    const end = endOfWeek(endOfMonth(visibleMonth));
    return eachDayOfInterval({ start, end });
  }, [visibleMonth]);

  const commit = (next: Date) => {
    onChange(toDateTime(next));
  };

  const openPicker = () => {
    const current = toSafeDate(value);
    setDraft(current);
    setVisibleMonth(startOfMonth(current));
    setCalendarOpen(true);
  };

  const closeCalendar = () => {
    setCalendarOpen(false);
  };

  const openNativeTime = (withDate: Date) => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: withDate,
        mode: 'time',
        is24Hour: false,
        onChange: (event: DateTimePickerEvent, time?: Date) => {
          if (event.type !== 'set' || !time) return;
          const final = new Date(withDate);
          final.setHours(time.getHours(), time.getMinutes(), 0, 0);
          commit(final);
        },
      });
      return;
    }
    setDraft(withDate);
    setIosTimeOpen(true);
  };

  const onDateNext = () => {
    closeCalendar();
    // Let the calendar modal dismiss before the native clock opens.
    setTimeout(() => openNativeTime(draft), 120);
  };

  const onIosTimeChange = (_event: DateTimePickerEvent, date?: Date) => {
    if (!date) return;
    setDraft(date);
  };

  const onIosTimeDone = () => {
    commit(draft);
    setIosTimeOpen(false);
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

      <Modal
        visible={calendarOpen}
        transparent
        animationType="fade"
        onRequestClose={closeCalendar}
      >
        <View style={styles.backdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={closeCalendar}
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
                onPress={closeCalendar}
                accessibilityRole="button"
                accessibilityLabel="Cancel"
                className="min-h-11 justify-center px-1"
              >
                <Text className="text-base font-medium text-stone-500">Cancel</Text>
              </Pressable>
              <Text className="text-base font-semibold text-stone-900">Select date</Text>
              <Pressable
                onPress={onDateNext}
                accessibilityRole="button"
                accessibilityLabel="Next"
                className="min-h-11 justify-center px-1"
              >
                <Text className="text-base font-semibold text-stone-900">Next</Text>
              </Pressable>
            </View>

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
          </View>
        </View>
      </Modal>

      {Platform.OS === 'ios' && iosTimeOpen ? (
        <Modal visible transparent animationType="fade" onRequestClose={() => setIosTimeOpen(false)}>
          <View style={styles.backdrop}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => setIosTimeOpen(false)}
              accessibilityLabel="Dismiss"
            />
            <View
              style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}
              className="bg-white"
            >
              <View className="items-center pb-2 pt-2">
                <View className="h-1 w-10 rounded-full bg-stone-300" />
              </View>
              <View className="flex-row items-center justify-between px-4 pb-3">
                <Pressable
                  onPress={() => setIosTimeOpen(false)}
                  accessibilityRole="button"
                  accessibilityLabel="Cancel"
                >
                  <Text className="text-base font-medium text-stone-500">Cancel</Text>
                </Pressable>
                <Text className="text-base font-semibold text-stone-900">Select time</Text>
                <Pressable
                  onPress={onIosTimeDone}
                  accessibilityRole="button"
                  accessibilityLabel="Done"
                >
                  <Text className="text-base font-semibold text-stone-900">Done</Text>
                </Pressable>
              </View>
              <DateTimePicker
                value={draft}
                mode="time"
                display="spinner"
                onChange={onIosTimeChange}
              />
            </View>
          </View>
        </Modal>
      ) : null}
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
});
