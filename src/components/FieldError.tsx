import { Text } from 'react-native';

type Props = {
  message?: string;
};

export function FieldError({ message }: Props) {
  if (!message) return null;
  return <Text className="text-sm text-rose-600">{message}</Text>;
}
