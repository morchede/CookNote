import { Pressable, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Text } from '@/components/atoms';
import { useTheme } from '@/theme/ThemeContext';

type Props = {
  title: string;
  /** Présent : affiche le bouton retour. */
  onBack?: () => void;
  /** Présent : affiche le bouton profil. */
  onProfilePress?: () => void;
};

export default function Header({ title, onBack, onProfilePress }: Props) {
  const { theme } = useTheme();
  const { colors, spacing } = theme;

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 56,
        paddingHorizontal: spacing.sm,
        gap: spacing.sm,
        backgroundColor: colors.surface,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      }}
    >
      {onBack ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Retour" hitSlop={8} onPress={onBack} style={{ padding: spacing.xs }}>
          <Ionicons name="chevron-back" size={26} color={colors.primary} />
        </Pressable>
      ) : null}
      <Text variant="subtitle" accessibilityRole="header" numberOfLines={1} style={{ flex: 1, paddingLeft: onBack ? 0 : spacing.sm }}>
        {title}
      </Text>
      {onProfilePress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ouvrir le profil"
          hitSlop={8}
          onPress={onProfilePress}
          style={{ padding: spacing.xs }}
        >
          <Ionicons name="person-circle-outline" size={28} color={colors.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}
