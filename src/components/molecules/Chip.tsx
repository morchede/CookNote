import { Pressable } from 'react-native';
import { Text } from '@/components/atoms';
import { useTheme } from '@/theme/ThemeContext';

type Props = {
  label: string;
  active: boolean;
  onPress: () => void;
};

/** Puce de filtre : touchez pour activer, touchez à nouveau pour désactiver. */
export default function Chip({ label, active, onPress }: Props) {
  const { theme } = useTheme();
  const { colors, radius, spacing } = theme;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={{
        minHeight: 40,
        justifyContent: 'center',
        paddingHorizontal: spacing.md,
        borderRadius: radius.pill,
        borderWidth: 1,
        borderColor: active ? colors.primary : colors.border,
        backgroundColor: active ? colors.primary : colors.surface,
      }}
    >
      <Text variant="label" style={{ color: active ? colors.onPrimary : colors.text }}>
        {label}
      </Text>
    </Pressable>
  );
}
