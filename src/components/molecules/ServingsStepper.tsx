import { Pressable, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Text } from '@/components/atoms';
import { useTheme } from '@/theme/ThemeContext';

type Props = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
};

export default function ServingsStepper({ value, onChange, min = 1, max = 8 }: Props) {
  const { theme } = useTheme();
  const { colors, spacing } = theme;
  const canDecrease = value > min;
  const canIncrease = value < max;

  const roundButton = (enabled: boolean) => ({
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    backgroundColor: colors.primary,
    opacity: enabled ? 1 : 0.4,
  });

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }} accessibilityLabel={`${value} personnes`}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Une personne de moins"
        disabled={!canDecrease}
        onPress={() => onChange(value - 1)}
        style={roundButton(canDecrease)}
      >
        <Ionicons name="remove" size={24} color={colors.onPrimary} />
      </Pressable>
      <Text variant="subtitle" style={{ minWidth: 28, textAlign: 'center' }}>
        {value}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Une personne de plus"
        disabled={!canIncrease}
        onPress={() => onChange(value + 1)}
        style={roundButton(canIncrease)}
      >
        <Ionicons name="add" size={24} color={colors.onPrimary} />
      </Pressable>
    </View>
  );
}
