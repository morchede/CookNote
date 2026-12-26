import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import Text from './Text';

type Props = {
  label: string;
  tone?: 'neutral' | 'primary' | 'success' | 'warning' | 'danger';
};

export default function Badge({ label, tone = 'neutral' }: Props) {
  const { theme } = useTheme();
  const { colors, radius, spacing } = theme;

  const toneColor =
    tone === 'primary'
      ? colors.primary
      : tone === 'success'
        ? colors.success
        : tone === 'warning'
          ? colors.warning
          : tone === 'danger'
            ? colors.error
            : colors.textMuted;

  return (
    <View
      style={[
        styles.badge,
        {
          // « 26 » en hexadécimal = 15 % d'opacité : fond teinté de la couleur du ton.
          backgroundColor: tone === 'neutral' ? colors.surface : `${toneColor}26`,
          borderColor: toneColor,
          borderRadius: radius.pill,
          paddingHorizontal: spacing.sm + 2,
        },
      ]}
    >
      <Text variant="caption" style={{ color: toneColor, fontWeight: '600' }}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start', borderWidth: 1, paddingVertical: 2 },
});
