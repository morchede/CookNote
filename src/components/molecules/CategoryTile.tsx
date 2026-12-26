import { Pressable } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Text } from '@/components/atoms';
import { useTheme } from '@/theme/ThemeContext';
import type { Category } from '@/types';
import { CATEGORY_LABELS } from '@/utils/categories';

type Props = {
  category: Category;
  /** Nombre de recettes de la catégorie. */
  count: number;
  onPress: (category: Category) => void;
};

// Record<Category, string> : ajouter « boisson » à l'union Category fait signaler ce fichier.
const ICONS: Record<Category, string> = {
  entree: 'leaf-outline',
  plat: 'restaurant-outline',
  dessert: 'ice-cream-outline',
  'petit-dejeuner': 'cafe-outline',
  snack: 'pizza-outline',
};

export default function CategoryTile({ category, count, onPress }: Props) {
  const { theme } = useTheme();
  const { colors, radius, spacing } = theme;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${CATEGORY_LABELS[category]}, ${count} ${count > 1 ? 'recettes' : 'recette'}`}
      onPress={() => onPress(category)}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: 110,
        padding: spacing.md,
        gap: spacing.xs,
        justifyContent: 'center',
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <Ionicons name={ICONS[category]} size={30} color={colors.primary} />
      <Text variant="subtitle">{CATEGORY_LABELS[category]}</Text>
      <Text variant="caption" color="textMuted">
        {count} {count > 1 ? 'recettes' : 'recette'}
      </Text>
    </Pressable>
  );
}
