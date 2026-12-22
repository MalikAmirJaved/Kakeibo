import { AddEntryScreen } from '@/screens/AddEntryScreen';
import { BudgetScreen } from '@/screens/BudgetScreen';
import { EditExpenseScreen } from '@/screens/EditExpenseScreen';
import { EditIncomeScreen } from '@/screens/EditIncomeScreen';
import { EditTransferScreen } from '@/screens/EditTransferScreen';
import { HistoryScreen } from '@/screens/HistoryScreen';
import { HomeScreen } from '@/screens/HomeScreen';
import { PlannedPurchaseFormScreen } from '@/screens/PlannedPurchaseFormScreen';
import { PlannedPurchasesScreen } from '@/screens/PlannedPurchasesScreen';
import { ReviewScreen } from '@/screens/ReviewScreen';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const sheetOptions = {
  presentation: 'transparentModal' as const,
  animation: 'slide_from_bottom' as const,
  contentStyle: { backgroundColor: 'transparent' },
};

export function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="History" component={HistoryScreen} />
      <Stack.Screen name="Budget" component={BudgetScreen} />
      <Stack.Screen name="Review" component={ReviewScreen} />
      <Stack.Screen name="PlannedPurchases" component={PlannedPurchasesScreen} />
      <Stack.Screen name="Add" component={AddEntryScreen} options={sheetOptions} />
      <Stack.Screen
        name="PlannedPurchaseForm"
        component={PlannedPurchaseFormScreen}
        options={sheetOptions}
      />
      <Stack.Screen name="EditExpense" component={EditExpenseScreen} options={sheetOptions} />
      <Stack.Screen name="EditIncome" component={EditIncomeScreen} options={sheetOptions} />
      <Stack.Screen name="EditTransfer" component={EditTransferScreen} options={sheetOptions} />
    </Stack.Navigator>
  );
}
