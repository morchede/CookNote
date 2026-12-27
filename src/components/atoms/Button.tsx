import { ActivityIndicator, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import Text from './Text';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export default function Button({ title, onPress, variant = 'primary', loading = false, disabled = false, style }: Props) {
  const { theme } = useTheme();
  const { colors, radius, spacing } = theme;
  const inactive = disabled || loading;

  const backgroundColor = variant === 'primary' ? colors.primary : variant === 'secondary' ? colors.surface : 'transparent';
  const borderColor = variant === 'secondary' ? colors.border : 'transparent';
  const labelColor = variant === 'primary' ? colors.onPrimary : colors.primary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor,
          borderColor,
          borderRadius: radius.md,
          paddingHorizontal: spacing.lg,
          opacity: inactive ? 0.5 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={labelColor} />
      ) : (
        <Text variant="label" style={{ color: labelColor, fontSize: 16 }}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // 48 px de haut : zone tactile confortable.
  base: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
});
