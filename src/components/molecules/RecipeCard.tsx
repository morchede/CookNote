import { Image, Pressable, View } from 'react-native';
import { Badge, Text } from '@/components/atoms';
import { useTheme } from '@/theme/ThemeContext';
import type { Difficulty, Recipe } from '@/types';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '@/utils/categories';
import { recipeImageSource } from '@/utils/recipeImage';

type Props = {
  recipe: Recipe;
  onPress: (recipeId: string) => void;
  /** Grande carte avec photo pleine largeur (recette du jour). */
  hero?: boolean;
};

const DIFFICULTY_TONES: Record<Difficulty, 'success' | 'warning' | 'danger'> = {
  facile: 'success',
  moyen: 'warning',
  difficile: 'danger',
};

export default function RecipeCard({ recipe, onPress, hero = false }: Props) {
  const { theme } = useTheme();
  const { colors, radius, spacing } = theme;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${recipe.title}, ${DIFFICULTY_LABELS[recipe.difficulty]}, ${recipe.durationMin} minutes`}
      onPress={() => onPress(recipe.id)}
      style={({ pressed }) => ({
        flexDirection: hero ? 'column' : 'row',
        gap: spacing.md,
        padding: spacing.sm,
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <Image
        source={recipeImageSource(recipe.image)}
        style={{ width: hero ? '100%' : 96, height: hero ? 210 : 96, borderRadius: radius.md }}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
      />
      <View style={{ flex: hero ? undefined : 1, gap: spacing.xs, justifyContent: 'center', padding: hero ? spacing.sm : 0 }}>
        <Text variant={hero ? 'title' : 'subtitle'} numberOfLines={2}>
          {recipe.title}
        </Text>
        <Text variant="caption" color="textMuted">
          {CATEGORY_LABELS[recipe.category]}
        </Text>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Badge label={DIFFICULTY_LABELS[recipe.difficulty]} tone={DIFFICULTY_TONES[recipe.difficulty]} />
          <Badge label={`${recipe.durationMin} min`} />
        </View>
      </View>
    </Pressable>
  );
}
