export type RootStackParamList = {
  Home: undefined;
  Add: { tab?: 'expense' | 'income' | 'transfer' } | undefined;
  History: undefined;
  Budget: undefined;
  Review: undefined;
  PlannedPurchases: undefined;
  PlannedPurchaseForm: { purchaseId?: number } | undefined;
  EditExpense: { transactionId: number };
  EditIncome: { transactionId: number };
  EditTransfer: { transactionId: number };
};
