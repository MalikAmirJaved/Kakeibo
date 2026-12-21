import { FieldError } from '@/components/FieldError';
import { formatEntryWhen, parseDate, toDateTime } from '@/utils/dates';
import DateTimePicker, {
  DateTimePickerAndroid,
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';

type Props = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  error?: string;
};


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

  const selected = toSafeDate(value);
  const [iosOpen, setIosOpen] = useState(false);
  const [iosMode, setIosMode] = useState<'date' | 'time'>('date');
  const [draft, setDraft] = useState(selected);

  const commit = (next: Date) => {
    onChange(toDateTime(next));
  };

  const openAndroid = () => {
    const current = toSafeDate(value);
    DateTimePickerAndroid.open({
      value: current,
      mode: 'date',
      onChange: (event: DateTimePickerEvent, date?: Date) => {
        if (event.type !== 'set' || !date) return;
        const withDate = new Date(current);
        withDate.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
        DateTimePickerAndroid.open({
          value: withDate,
          mode: 'time',
          is24Hour: false,
          onChange: (timeEvent: DateTimePickerEvent, time?: Date) => {
            if (timeEvent.type !== 'set' || !time) return;
            const final = new Date(withDate);
            final.setHours(time.getHours(), time.getMinutes(), 0, 0);
            commit(final);
          },
        });
      },
    });
  };

  const openIos = () => {
    setDraft(toSafeDate(value));
    setIosMode('date');
    setIosOpen(true);
  };

  const onPress = () => {
    if (Platform.OS === 'android') {
      openAndroid();
      return;
    }
    openIos();
  };

  const onIosChange = (_event: DateTimePickerEvent, date?: Date) => {
    if (!date) return;
    setDraft(date);
  };

  const onIosContinue = () => {
    if (iosMode === 'date') {
      setIosMode('time');
      return;
    }
    commit(draft);
    setIosOpen(false);
  };

  return (
    <View className="gap-2">
      <Text className={`text-sm font-medium ${error ? 'text-rose-700' : 'text-stone-700'}`}>
        {label}
      </Text>
      <Pressable
        onPress={onPress}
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


      {Platform.OS === 'ios' && iosOpen ? (
        <View className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
          <View className="flex-row items-center justify-between border-b border-stone-100 px-4 py-3">
            <Pressable
              onPress={() => setIosOpen(false)}
              accessibilityRole="button"
              accessibilityLabel="Cancel"
            >
              <Text className="text-sm font-medium text-stone-500">Cancel</Text>
            </Pressable>
            <Text className="text-sm font-semibold text-stone-900">
              {iosMode === 'date' ? 'Select date' : 'Select time'}
            </Text>
            <Pressable
              onPress={onIosContinue}
              accessibilityRole="button"
              accessibilityLabel={iosMode === 'date' ? 'Next' : 'Done'}
            >
              <Text className="text-sm font-semibold text-stone-900">
                {iosMode === 'date' ? 'Next' : 'Done'}
              </Text>
            </Pressable>
          </View>
          <DateTimePicker
            value={draft}
            mode={iosMode}
            display="spinner"
            onChange={onIosChange}
          />
        </View>
      ) : null}
    </View>
  );
}
