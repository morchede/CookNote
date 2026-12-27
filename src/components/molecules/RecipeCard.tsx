import { Image, Pressable, View } from 'react-native';
import { Badge, Text } from '@/components/atoms';
import { useTheme } from '@/theme/ThemeContext';
import type { Difficulty, Recipe } from '@/types';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '@/utils/categories';
import { resolveImageUri } from '@/utils/photoStorage';

type Props = {
  recipe: Recipe;
  onPress: (recipeId: string) => void;
};

const DIFFICULTY_TONES: Record<Difficulty, 'success' | 'warning' | 'danger'> = {
  facile: 'success',
  moyen: 'warning',
  difficile: 'danger',
};

export default function RecipeCard({ recipe, onPress }: Props) {
  const { theme } = useTheme();
  const { colors, radius, spacing } = theme;
  const imageUri = resolveImageUri(recipe.image);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${recipe.title}, ${DIFFICULTY_LABELS[recipe.difficulty]}, ${recipe.durationMin} minutes`}
      onPress={() => onPress(recipe.id)}
      style={({ pressed }) => ({
        flexDirection: 'row',
        gap: spacing.md,
        padding: spacing.sm,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      {imageUri !== null ? (
        <Image source={{ uri: imageUri }} style={{ width: 80, height: 80, borderRadius: radius.md }} resizeMode="cover" />
      ) : (
        <View
          style={{
            width: 80,
            height: 80,
            borderRadius: radius.md,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.background,
          }}
        >
          {/* TODO : image par défaut du catalogue (le champ image est un nom de fichier). */}
          <Text variant="title" color="primary">
            {recipe.title.charAt(0)}
          </Text>
        </View>
      )}
      <View style={{ flex: 1, gap: spacing.xs, justifyContent: 'center' }}>
        <Text variant="subtitle" numberOfLines={2}>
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
