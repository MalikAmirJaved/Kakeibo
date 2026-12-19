export type RootStackParamList = {
  Home: undefined;
  Add: undefined;
  AddIncome: undefined;
  History: undefined;
  Budget: undefined;
  Review: undefined;
  EditExpense: { transactionId: number };
  EditIncome: { transactionId: number };
};
