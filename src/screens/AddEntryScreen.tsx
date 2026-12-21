import { BottomSheet } from '@/components/BottomSheet';
import { CategoryPicker } from '@/components/CategoryPicker';
import { DateTimePickerField } from '@/components/DateTimePickerField';
import { FieldError } from '@/components/FieldError';
import { amountInputClassName, inputClassName } from '@/components/formStyles';
import { WalletPicker } from '@/components/WalletPicker';
import type { RootStackParamList } from '@/navigation/types';
import { useAppStore } from '@/store/useAppStore';
import type { TransactionKind } from '@/types';
import { normalizeDateTime, toDateTime } from '@/utils/dates';
import { sanitizeMoneyInput } from '@/utils/money';
import { validateAmount, validateDateTime } from '@/utils/validation';

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';

type Props = NativeStackScreenProps<RootStackParamList, 'Add'>;

type FormValues = {
  amount: string;
  source: string;
  note: string;
  date: string;
};

export function AddEntryScreen({ navigation, route }: Props) {
  const initialTab = route.params?.tab === 'income' ? 'income' : 'expense';
  const {
    categories,
    wallets,
    incomeSources,
    selectedWalletId,
    addExpense,
    addIncome,
    addCategory,
    settings,
  } = useAppStore();

  const [tab, setTab] = useState<TransactionKind>(initialTab);
  const [categoryId, setCategoryId] = useState<number | null>(categories[0]?.id ?? null);
  const [categoryError, setCategoryError] = useState<string | undefined>();
  const [walletId, setWalletId] = useState<number | null>(selectedWalletId);
  const [walletError, setWalletError] = useState<string | undefined>();
  const [sourceError, setSourceError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);
  const amountRef = useRef<TextInput>(null);

  const defaultSource = incomeSources[0]?.name ?? 'Salary';

  useEffect(() => {
    const timer = setTimeout(() => {
      amountRef.current?.focus();
    }, 350);
    return () => clearTimeout(timer);
  }, []);

  const { control, handleSubmit, setValue, watch, reset, formState } = useForm<FormValues>({
    defaultValues: {
      amount: '',
      source: initialTab === 'income' ? defaultSource : '',
      note: '',
      date: toDateTime(),
    },
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });

  const source = watch('source');
  const { errors } = formState;


  useEffect(() => {
    setTab(route.params?.tab === 'income' ? 'income' : 'expense');
  }, [route.params?.tab]);

  useEffect(() => {
    if (categoryId == null && categories[0]) {
      setCategoryId(categories[0].id);
    }
  }, [categories, categoryId]);

  useEffect(() => {
    if (walletId == null && selectedWalletId != null) {
      setWalletId(selectedWalletId);
    } else if (walletId == null && wallets[0]) {
      setWalletId(wallets[0].id);
    }
  }, [selectedWalletId, wallets, walletId]);

  const close = () => navigation.goBack();

  const switchTab = (next: TransactionKind) => {
    if (next === tab) return;
    setTab(next);
    setCategoryError(undefined);
    setWalletError(undefined);
    setSourceError(undefined);
    reset({
      amount: '',
      source: next === 'income' ? defaultSource : '',
      note: '',
      date: toDateTime(),
    });
    setTimeout(() => amountRef.current?.focus(), 50);
  };

  const onSubmit = handleSubmit(async (values) => {
    if (walletId == null) {
      setWalletError('Pick a wallet');
      return;
    }
    if (tab === 'expense' && categoryId == null) {
      setCategoryError('Pick a category');
      return;
    }
    if (tab === 'income' && !values.source.trim()) {
      setSourceError('Where from is required');
      return;
    }
    setCategoryError(undefined);
    setWalletError(undefined);
    setSourceError(undefined);

    const amount = Number(values.amount);
    const date = normalizeDateTime(values.date.trim() || toDateTime());

    try {
      setSaving(true);
      if (tab === 'income') {
        await addIncome({
          amount,
          incomeSource: values.source.trim(),
          note: values.note.trim(),
          date,
          walletId,
        });
      } else {
        await addExpense({
          amount,
          categoryId: categoryId!,
          note: values.note,
          date,
          walletId,
        });
      }
      close();
    } catch (error) {
      Alert.alert('Could not save', error instanceof Error ? error.message : 'Try again.');
    } finally {
      setSaving(false);
    }
  });



  const isIncome = tab === 'income';

  return (
    <BottomSheet
      title="Add entry"
      subtitle={`Amounts in ${settings.currency}`}
      onClose={close}
    >
      <View className="flex-row rounded-xl bg-stone-200/80 p-1">
        <Pressable
          onPress={() => switchTab('expense')}
          accessibilityRole="tab"
          accessibilityState={{ selected: !isIncome }}
          className={`min-h-11 flex-1 items-center justify-center rounded-lg ${!isIncome ? 'bg-white' : ''}`}
        >
          <Text className={`text-sm font-semibold ${!isIncome ? 'text-stone-900' : 'text-stone-500'}`}>
            Expense
          </Text>
        </Pressable>
        <Pressable
          onPress={() => switchTab('income')}
          accessibilityRole="tab"
          accessibilityState={{ selected: isIncome }}
          className={`min-h-11 flex-1 items-center justify-center rounded-lg ${isIncome ? 'bg-white' : ''}`}
        >
          <Text className={`text-sm font-semibold ${isIncome ? 'text-stone-900' : 'text-stone-500'}`}>
            Income
          </Text>
        </Pressable>
      </View>

      <View className="gap-2">
        <Text className={`text-sm font-medium ${errors.amount ? 'text-rose-700' : 'text-stone-700'}`}>
          Amount
        </Text>
        <Controller
          control={control}
          name="amount"
          rules={{ validate: validateAmount }}
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              ref={amountRef}
              className={amountInputClassName(!!errors.amount)}
              keyboardType="decimal-pad"
              placeholder="0"
              value={value}
              onChangeText={(text) => onChange(sanitizeMoneyInput(text))}
              onBlur={onBlur}
              autoFocus
              editable
              showSoftInputOnFocus
              accessibilityLabel={isIncome ? 'Income amount' : 'Expense amount'}
            />

          )}
        />
        <FieldError message={errors.amount?.message} />
      </View>

      <WalletPicker
        wallets={wallets}
        value={walletId}
        error={walletError}
        onChange={(id) => {
          setWalletId(id);
          setWalletError(undefined);
        }}
      />

      {isIncome ? (
        <>
          <View className="gap-2">
            <Text
              className={`text-sm font-medium ${sourceError ? 'text-rose-700' : 'text-stone-700'}`}
            >
              Where from?
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {incomeSources.map((item) => {
                const selected = source.trim().toLowerCase() === item.name.toLowerCase();
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      setValue('source', item.name);
                      setSourceError(undefined);
                    }}
                    className={`rounded-full px-3 py-2 ${selected ? 'bg-emerald-800' : 'border border-stone-300 bg-white'}`}
                  >
                    <Text className={`text-sm ${selected ? 'text-white' : 'text-stone-800'}`}>
                      {item.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Controller
              control={control}
              name="source"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  className={inputClassName(!!sourceError)}
                  placeholder="Or type a new source"
                  value={value}
                  onChangeText={(text) => {
                    onChange(text);
                    if (sourceError) setSourceError(undefined);
                  }}
                  accessibilityLabel="Income source"
                />
              )}
            />
            <FieldError message={sourceError} />
          </View>

          <View className="gap-2">
            <Text className="text-sm font-medium text-stone-700">Note (optional)</Text>
            <Controller
              control={control}
              name="note"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  className={inputClassName()}
                  placeholder="e.g. December paycheck"
                  value={value}
                  onChangeText={onChange}
                  accessibilityLabel="Income note"
                />
              )}
            />
          </View>
        </>
      ) : (
        <>
          <CategoryPicker
            categories={categories}
            value={categoryId}
            error={categoryError}
            currency={settings.currency}
            onChange={(id) => {
              setCategoryId(id);
              setCategoryError(undefined);
            }}
            onCreate={addCategory}
          />

          <View className="gap-2">
            <Text className="text-sm font-medium text-stone-700">Note (optional)</Text>
            <Controller
              control={control}
              name="note"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  className={inputClassName()}
                  placeholder="What was this for?"
                  value={value}
                  onChangeText={onChange}
                  accessibilityLabel="Expense note"
                />
              )}
            />
          </View>
        </>
      )}


      <Controller
        control={control}
        name="date"
        rules={{ validate: validateDateTime }}
        render={({ field: { onChange, value } }) => (
          <DateTimePickerField
            value={value}
            onChange={onChange}
            error={errors.date?.message}
          />
        )}
      />

      <Pressable
        onPress={onSubmit}
        disabled={saving || formState.isSubmitting}
        accessibilityRole="button"
        accessibilityLabel={isIncome ? 'Save income' : 'Save expense'}
        className={`min-h-12 items-center justify-center rounded-2xl py-4 ${
          isIncome ? 'bg-emerald-800' : 'bg-stone-900 active:bg-stone-800'
        }`}
      >
        <Text className="text-base font-semibold text-white">
          {saving ? 'Saving…' : isIncome ? 'Save income' : 'Save expense'}
        </Text>
      </Pressable>
    </BottomSheet>
  );
}
