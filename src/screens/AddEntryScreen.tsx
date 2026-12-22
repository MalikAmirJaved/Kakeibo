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
import { extraWallets, nextOtherWalletId } from '@/utils/wallets';

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';

type Props = NativeStackScreenProps<RootStackParamList, 'Add'>;

type FormValues = {
  amount: string;
  source: string;
  note: string;
  date: string;
};

function initialTabFromRoute(tab?: TransactionKind): TransactionKind {
  if (tab === 'income' || tab === 'transfer') return tab;
  return 'expense';
}

export function AddEntryScreen({ navigation, route }: Props) {
  const initialTab = initialTabFromRoute(route.params?.tab);
  const {
    categories,
    wallets,
    incomeSources,
    selectedWalletId,
    addExpense,
    addIncome,
    addTransfer,
    addCategory,
    settings,
  } = useAppStore();

  const entryWallets = useMemo(() => extraWallets(wallets), [wallets]);
  const transferWallets = entryWallets;

  const [tab, setTab] = useState<TransactionKind>(initialTab);
  const [categoryId, setCategoryId] = useState<number | null>(categories[0]?.id ?? null);
  const [categoryError, setCategoryError] = useState<string | undefined>();
  const [walletId, setWalletId] = useState<number | null>(null);
  const [walletError, setWalletError] = useState<string | undefined>();
  const [fromWalletId, setFromWalletId] = useState<number | null>(null);
  const [toWalletId, setToWalletId] = useState<number | null>(null);
  const [fromError, setFromError] = useState<string | undefined>();
  const [toError, setToError] = useState<string | undefined>();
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

  const { control, handleSubmit, setValue, watch, getValues, formState } = useForm<FormValues>({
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
    setTab(initialTabFromRoute(route.params?.tab));
  }, [route.params?.tab]);

  useEffect(() => {
    if (categoryId == null && categories[0]) {
      setCategoryId(categories[0].id);
    }
  }, [categories, categoryId]);

  useEffect(() => {
    if (entryWallets.length === 0) {
      setWalletId(null);
      return;
    }
    setWalletId((current) => {
      if (current != null && entryWallets.some((wallet) => wallet.id === current)) return current;
      const selectedExtra = entryWallets.find((wallet) => wallet.id === selectedWalletId);
      return selectedExtra?.id ?? entryWallets[0].id;
    });
  }, [entryWallets, selectedWalletId]);

  useEffect(() => {
    if (transferWallets.length === 0) {
      setFromWalletId(null);
      setToWalletId(null);
      return;
    }
    setFromWalletId((current) => {
      if (current != null && transferWallets.some((wallet) => wallet.id === current)) return current;
      const selectedExtra = transferWallets.find((wallet) => wallet.id === selectedWalletId);
      return selectedExtra?.id ?? transferWallets[0].id;
    });
    setToWalletId((current) => {
      if (current != null && transferWallets.some((wallet) => wallet.id === current)) return current;
      const fromId =
        selectedWalletId != null && transferWallets.some((wallet) => wallet.id === selectedWalletId)
          ? selectedWalletId
          : transferWallets[0].id;
      return transferWallets.find((wallet) => wallet.id !== fromId)?.id ?? null;
    });
  }, [transferWallets, selectedWalletId]);

  const close = () => navigation.goBack();

  const switchTab = (next: TransactionKind) => {
    if (next === tab) return;
    setTab(next);
    setCategoryError(undefined);
    setSourceError(undefined);
    setFromError(undefined);
    setToError(undefined);
    // Keep amount, wallet, note, date. Only ensure income has a where-from default.
    if (next === 'income' && !getValues('source').trim()) {
      setValue('source', defaultSource);
    }
  };

  const onSubmit = handleSubmit(async (values) => {
    const amount = Number(values.amount);
    const date = normalizeDateTime(values.date.trim() || toDateTime());

    if (tab === 'transfer') {
      let valid = true;
      if (transferWallets.length < 2) {
        setFromError('Add two extra wallets first');
        valid = false;
      }
      if (fromWalletId == null) {
        setFromError('Pick a wallet');
        valid = false;
      }
      if (toWalletId == null) {
        setToError('Pick a wallet');
        valid = false;
      }
      if (fromWalletId != null && toWalletId != null && fromWalletId === toWalletId) {
        setToError('Pick a different wallet');
        valid = false;
      }
      if (!valid) return;
      setFromError(undefined);
      setToError(undefined);

      try {
        setSaving(true);
        await addTransfer({
          amount,
          fromWalletId: fromWalletId!,
          toWalletId: toWalletId!,
          note: values.note.trim(),
          date,
        });
        close();
      } catch (error) {
        Alert.alert('Could not save', error instanceof Error ? error.message : 'Try again.');
      } finally {
        setSaving(false);
      }
      return;
    }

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
  const isTransfer = tab === 'transfer';
  const canTransfer = transferWallets.length >= 2;

  return (
    <BottomSheet
      title="Add entry"
      subtitle={`Amounts in ${settings.currency}`}
      onClose={close}
    >
      <View className="flex-row rounded-xl bg-stone-200/80 p-1">
        {(
          [
            { id: 'expense', label: 'Expense' },
            { id: 'income', label: 'Income' },
            { id: 'transfer', label: 'Transfer' },
          ] as const
        ).map((option) => {
          const selected = tab === option.id;
          return (
            <Pressable
              key={option.id}
              onPress={() => switchTab(option.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              className={`min-h-11 flex-1 items-center justify-center rounded-lg ${selected ? 'bg-white' : ''}`}
            >
              <Text className={`text-sm font-semibold ${selected ? 'text-stone-900' : 'text-stone-500'}`}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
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
              accessibilityLabel={
                isTransfer ? 'Transfer amount' : isIncome ? 'Income amount' : 'Expense amount'
              }
            />
          )}
        />
        <FieldError message={errors.amount?.message} />
      </View>

      {isTransfer ? (
        canTransfer ? (
          <>
            <WalletPicker
              wallets={transferWallets}
              value={fromWalletId}
              error={fromError}
              label="From"
              onChange={(id) => {
                setFromWalletId(id);
                setFromError(undefined);
                if (toWalletId === id) {
                  setToWalletId(nextOtherWalletId(transferWallets, toWalletId, id));
                  setToError(undefined);
                }
              }}
            />
            <WalletPicker
              wallets={transferWallets}
              value={toWalletId}
              error={toError}
              label="To"
              onChange={(id) => {
                setToWalletId(id);
                setToError(undefined);
                if (fromWalletId === id) {
                  setFromWalletId(nextOtherWalletId(transferWallets, fromWalletId, id));
                  setFromError(undefined);
                }
              }}
            />
          </>
        ) : (
          <View className="rounded-2xl border border-stone-200 bg-white px-4 py-4">
            <Text className="text-base font-semibold text-stone-900">Need two extra wallets</Text>
            <Text className="mt-1 text-sm leading-5 text-stone-600">
              Transfers move money between extra wallets.
            </Text>
            <Pressable
              onPress={() => navigation.navigate('Budget')}
              accessibilityRole="button"
              accessibilityLabel="Open budgets to add wallets"
              className="mt-3 min-h-11 items-center justify-center rounded-xl bg-stone-900 px-4 py-2"
            >
              <Text className="text-sm font-semibold text-white">Add wallets</Text>
            </Pressable>
            <FieldError message={fromError} />
          </View>
        )
      ) : (
        <WalletPicker
          wallets={entryWallets}
          value={walletId}
          error={walletError}
          onChange={(id) => {
            setWalletId(id);
            setWalletError(undefined);
          }}
        />
      )}

      {isTransfer ? null : isIncome ? (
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
      ) : (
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
      )}

      <View className="gap-2">
        <Text className="text-sm font-medium text-stone-700">Note (optional)</Text>
        <Controller
          control={control}
          name="note"
          render={({ field: { onChange, value } }) => (
            <TextInput
              className={inputClassName()}
              placeholder={
                isTransfer
                  ? 'e.g. Cash for the week'
                  : isIncome
                    ? 'e.g. December paycheck'
                    : 'What was this for?'
              }
              value={value}
              onChangeText={onChange}
              accessibilityLabel={
                isTransfer ? 'Transfer note' : isIncome ? 'Income note' : 'Expense note'
              }
            />
          )}
        />
      </View>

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
        disabled={saving || formState.isSubmitting || (isTransfer && !canTransfer)}
        accessibilityRole="button"
        accessibilityLabel={
          isTransfer ? 'Save transfer' : isIncome ? 'Save income' : 'Save expense'
        }
        className={`min-h-12 items-center justify-center rounded-2xl py-4 ${
          isIncome ? 'bg-emerald-800' : 'bg-stone-900 active:bg-stone-800'
        } ${isTransfer && !canTransfer ? 'opacity-50' : ''}`}
      >
        <Text className="text-base font-semibold text-white">
          {saving ? 'Saving…' : isTransfer ? 'Save transfer' : isIncome ? 'Save income' : 'Save expense'}
        </Text>
      </Pressable>
    </BottomSheet>
  );
}
