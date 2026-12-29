import { Pressable, TextInput, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useTheme } from '@/theme/ThemeContext';

type Props = {
  /** Composant contrôlé : la valeur vient du parent. */
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
};

export default function SearchBar({ value, onChangeText, placeholder = 'Rechercher une recette…' }: Props) {
  const { theme } = useTheme();
  const { colors, radius, spacing, typography } = theme;

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 52,
        paddingHorizontal: spacing.md,
        gap: spacing.sm,
        backgroundColor: colors.surface,
        borderColor: colors.surface,
        borderWidth: 1,
        borderRadius: radius.pill,
      }}
    >
      <Ionicons name="search-outline" size={20} color={colors.textMuted} />
      <TextInput
        accessibilityLabel="Rechercher"
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        returnKeyType="search"
        autoCorrect={false}
        style={{ flex: 1, color: colors.text, fontSize: typography.body.fontSize, paddingVertical: spacing.sm }}
      />
      {value.length > 0 ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Effacer la recherche" hitSlop={8} onPress={() => onChangeText('')}>
          <Ionicons name="close-circle" size={20} color={colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}
