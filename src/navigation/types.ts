export type RootStackParamList = {
  Home: undefined;
  Add: { tab?: 'expense' | 'income' } | undefined;
  History: undefined;
  Budget: undefined;
  Review: undefined;
  EditExpense: { transactionId: number };
  EditIncome: { transactionId: number };
};
