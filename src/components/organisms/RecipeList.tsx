import { FlatList, View } from 'react-native';
import StateMessage from '@/components/molecules/StateMessage';
import RecipeCard from '@/components/molecules/RecipeCard';
import { useTheme } from '@/theme/ThemeContext';
import type { Recipe } from '@/types';

type Props = {
  recipes: readonly Recipe[];
  status: 'idle' | 'loading' | 'success' | 'error';
  error?: string | null;
  onRetry?: () => void;
  onPressRecipe: (recipeId: string) => void;
  emptyTitle?: string;
  emptyMessage?: string;
};

/** Liste de recettes avec les trois états obligatoires : chargement, vide, erreur avec Réessayer. */
export default function RecipeList({
  recipes,
  status,
  error = null,
  onRetry,
  onPressRecipe,
  emptyTitle = 'Aucune recette',
  emptyMessage = 'Essayez un autre mot-clé ou un autre filtre.',
}: Props) {
  const { theme } = useTheme();

  if (status === 'error') {
    return <StateMessage kind="error" message={error ?? undefined} onRetry={onRetry} />;
  }
  if ((status === 'loading' || status === 'idle') && recipes.length === 0) {
    return <StateMessage kind="loading" message="Chargement des recettes…" />;
  }

  return (
    <FlatList
      data={recipes}
      keyExtractor={(recipe) => recipe.id}
      renderItem={({ item }) => <RecipeCard recipe={item} onPress={onPressRecipe} />}
      ItemSeparatorComponent={() => <View style={{ height: theme.spacing.sm }} />}
      contentContainerStyle={recipes.length === 0 ? { flexGrow: 1 } : { padding: theme.spacing.md }}
      ListEmptyComponent={<StateMessage kind="empty" title={emptyTitle} message={emptyMessage} />}
      keyboardShouldPersistTaps="handled"
    />
  );
}
