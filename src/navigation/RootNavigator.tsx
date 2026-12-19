import { AddExpenseScreen } from '@/screens/AddExpenseScreen';
import { AddIncomeScreen } from '@/screens/AddIncomeScreen';
import { BudgetScreen } from '@/screens/BudgetScreen';
import { EditExpenseScreen } from '@/screens/EditExpenseScreen';
import { EditIncomeScreen } from '@/screens/EditIncomeScreen';
import { HistoryScreen } from '@/screens/HistoryScreen';
import { HomeScreen } from '@/screens/HomeScreen';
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
      <Stack.Screen name="Add" component={AddExpenseScreen} options={sheetOptions} />
      <Stack.Screen name="AddIncome" component={AddIncomeScreen} options={sheetOptions} />
      <Stack.Screen name="EditExpense" component={EditExpenseScreen} options={sheetOptions} />
      <Stack.Screen name="EditIncome" component={EditIncomeScreen} options={sheetOptions} />
    </Stack.Navigator>
  );
}
