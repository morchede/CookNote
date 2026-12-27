import { useEffect, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useShallow } from 'zustand/react/shallow';
import { Badge, Button, Text } from '@/components/atoms';
import ServingsStepper from '@/components/molecules/ServingsStepper';
import StateMessage from '@/components/molecules/StateMessage';
import { useCurrentUserId } from '@/hooks/useCurrentUserId';
import { selectIsFavorite, useFavoritesStore } from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useShoppingStore } from '@/store/useShoppingStore';
import { useTheme } from '@/theme/ThemeContext';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '@/utils/categories';
import { resolveImageUri } from '@/utils/photoStorage';
import { formatQuantity, scaleQuantity } from '@/utils/scaleQuantity';

type Props = {
  recipeId: string;
};

const MIN_SERVINGS = 1;
const MAX_SERVINGS = 8;

export default function RecipeDetailScreen({ recipeId }: Props) {
  const { theme } = useTheme();
  const { colors, radius, spacing } = theme;
  const userId = useCurrentUserId();

  // Plusieurs valeurs lues d'un coup : useShallow évite un rendu à chaque changement d'un autre champ.
  const { recipe, status, error } = useRecipesStore(
    useShallow((s) => ({ recipe: s.selectedRecipe, status: s.detailStatus, error: s.detailError })),
  );
  const loadRecipe = useRecipesStore((s) => s.loadRecipe);

  const isFavorite = useFavoritesStore(selectIsFavorite(userId, recipeId));
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);
  const addFromRecipe = useShoppingStore((s) => s.addFromRecipe);

  // État local : jamais écrit dans un store. null = valeur par défaut de la recette.
  const [chosenServings, setChosenServings] = useState<number | null>(null);

  useEffect(() => {
    setChosenServings(null);
    void loadRecipe(recipeId, userId);
  }, [recipeId, userId, loadRecipe]);

  if (status === 'loading' || status === 'idle') {
    return <StateMessage kind="loading" message="Chargement de la recette…" />;
  }

  if (status === 'error' || !recipe) {
    if (error?.kind === 'not-found') {
      return (
        <StateMessage
          kind="empty"
          title="Recette introuvable"
          message={`Aucune recette ne correspond à l'identifiant « ${error.recipeId} ».`}
        />
      );
    }
    return (
      <StateMessage
        kind="error"
        message={error?.message ?? 'Impossible de charger la recette.'}
        onRetry={() => void loadRecipe(recipeId, userId)}
      />
    );
  }

  const handleAddToShoppingList = () => {
    if (userId === null) return;
    const outcome = addFromRecipe(userId, recipe, servings);
    Alert.alert(
      'Liste de courses',
      outcome === 'added'
        ? `Les ingrédients de « ${recipe.title} » (${servings} pers.) ont été ajoutés à votre liste.`
        : `La liste de « ${recipe.title} » a été mise à jour pour ${servings} pers.`,
    );
  };

  const imageUri = resolveImageUri(recipe.image);
  const servings = Math.min(MAX_SERVINGS, Math.max(MIN_SERVINGS, chosenServings ?? recipe.servings));

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: spacing.sm }}>
      {imageUri !== null ? (
        <Image source={{ uri: imageUri }} style={{ height: 180, borderRadius: radius.lg }} resizeMode="cover" />
      ) : (
        <View
          style={{
            height: 180,
            borderRadius: radius.lg,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.surface,
          }}
        >
          {/* TODO : image par défaut du catalogue (le champ image est un nom de fichier). */}
          <Text variant="title" color="primary" style={{ fontSize: 64, lineHeight: 72 }}>
            {recipe.title.charAt(0)}
          </Text>
        </View>
      )}

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text variant="title" style={{ flex: 1 }}>
          {recipe.title}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          disabled={userId === null}
          hitSlop={8}
          onPress={() => userId !== null && toggleFavorite(userId, recipe.id)}
        >
          <Ionicons name={isFavorite ? 'heart' : 'heart-outline'} size={32} color={isFavorite ? colors.error : colors.textMuted} />
        </Pressable>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        <Badge label={CATEGORY_LABELS[recipe.category]} tone="primary" />
        <Badge label={DIFFICULTY_LABELS[recipe.difficulty]} />
        <Badge label={`${recipe.durationMin} min`} />
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm }}>
        <Text variant="subtitle">Personnes</Text>
        <ServingsStepper value={servings} onChange={setChosenServings} min={MIN_SERVINGS} max={MAX_SERVINGS} />
      </View>

      <Text variant="subtitle" style={{ marginTop: spacing.md }}>
        Ingrédients
      </Text>
      {recipe.ingredients.map((ingredient) => (
        <Text key={ingredient.name}>
          • {formatQuantity(scaleQuantity(ingredient.quantity, recipe.servings, servings))} {ingredient.unit} {ingredient.name}
        </Text>
      ))}

      <Text variant="subtitle" style={{ marginTop: spacing.md }}>
        Étapes
      </Text>
      {recipe.steps.map((step, index) => (
        <Text key={`${index}-${step}`}>
          {index + 1}. {step}
        </Text>
      ))}

      <Button
        title="Ajouter à ma liste de courses"
        disabled={userId === null}
        onPress={handleAddToShoppingList}
        style={{ marginTop: spacing.lg }}
      />
    </ScrollView>
  );
}
