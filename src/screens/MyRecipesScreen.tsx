import { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { Button, Text } from '@/components/atoms';
import RecipeCard from '@/components/molecules/RecipeCard';
import StateMessage from '@/components/molecules/StateMessage';
import { useCurrentUserId } from '@/hooks/useCurrentUserId';
import { selectFavoriteIds, useFavoritesStore } from '@/store/useFavoritesStore';
import { selectCustomRecipes, useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme/ThemeContext';
import type { Recipe } from '@/types';
import { deletePhoto } from '@/utils/photoStorage';

type Props = {
  onOpenRecipe: (recipeId: string) => void;
  onCreate: () => void;
  onEdit: (recipeId: string) => void;
};

type Segment = 'favorites' | 'created';

export default function MyRecipesScreen({ onOpenRecipe, onCreate, onEdit }: Props) {
  const { theme } = useTheme();
  const { colors, radius, spacing } = theme;
  const userId = useCurrentUserId();
  const [segment, setSegment] = useState<Segment>('favorites');

  const favoriteIds = useFavoritesStore(selectFavoriteIds(userId));
  const removeFavorite = useFavoritesStore((s) => s.removeFavorite);
  const custom = useRecipesStore(selectCustomRecipes(userId));
  const { catalog, status } = useRecipesStore(useShallow((s) => ({ catalog: s.catalog, status: s.status })));
  const retry = useRecipesStore((s) => s.retry);
  const deleteCustomRecipe = useRecipesStore((s) => s.deleteCustomRecipe);

  // Un favori peut être une recette du catalogue ou une recette créée par l'utilisateur.
  const favorites = useMemo(() => {
    const byId = new Map<string, Recipe>();
    for (const recipe of [...catalog, ...custom]) byId.set(recipe.id, recipe);
    return favoriteIds.flatMap((id) => {
      const recipe = byId.get(id);
      return recipe ? [recipe] : [];
    });
  }, [catalog, custom, favoriteIds]);

  const confirmDelete = (recipe: Recipe) => {
    if (userId === null) return;
    Alert.alert('Supprimer la recette', `Supprimer « ${recipe.title} » définitivement ?`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          deleteCustomRecipe(userId, recipe.id);
          removeFavorite(userId, recipe.id);
          void deletePhoto(recipe.image);
        },
      },
    ]);
  };

  const data: readonly Recipe[] = segment === 'favorites' ? favorites : custom;
  const pendingFavorites = segment === 'favorites' && favorites.length === 0 && favoriteIds.length > 0;

  return (
    <View style={{ flex: 1, padding: spacing.md, gap: spacing.md }}>
      <View style={{ flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.xs }}>
        <SegmentButton label="Favoris" active={segment === 'favorites'} onPress={() => setSegment('favorites')} />
        <SegmentButton label="Créées par moi" active={segment === 'created'} onPress={() => setSegment('created')} />
      </View>

      {segment === 'created' ? <Button title="+ Nouvelle recette" onPress={onCreate} /> : null}

      {pendingFavorites && status === 'loading' ? (
        <StateMessage kind="loading" message="Chargement de vos favoris…" />
      ) : pendingFavorites && status === 'error' ? (
        <StateMessage kind="error" title="Impossible de charger vos favoris" onRetry={() => void retry()} />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(recipe) => recipe.id}
          contentContainerStyle={data.length === 0 ? { flexGrow: 1 } : { gap: spacing.md }}
          ListEmptyComponent={
            segment === 'favorites' ? (
              <StateMessage
                kind="empty"
                title="Pas encore de favori"
                message="Touchez le cœur sur une recette pour la retrouver ici."
              />
            ) : (
              <StateMessage
                kind="empty"
                title="Vous n'avez créé aucune recette"
                message="Touchez « Nouvelle recette » pour écrire la vôtre."
              />
            )
          }
          renderItem={({ item }) => (
            <View style={{ gap: spacing.xs }}>
              <RecipeCard recipe={item} onPress={onOpenRecipe} />
              {segment === 'created' ? (
                <View style={{ flexDirection: 'row', gap: spacing.lg, paddingHorizontal: spacing.sm }}>
                  <Pressable accessibilityRole="button" hitSlop={8} onPress={() => onEdit(item.id)}>
                    <Text variant="label" color="primary">
                      Modifier
                    </Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" hitSlop={8} onPress={() => confirmDelete(item)}>
                    <Text variant="label" color="error">
                      Supprimer
                    </Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          )}
        />
      )}
    </View>
  );
}

function SegmentButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const { theme } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={{
        flex: 1,
        minHeight: 40,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: theme.radius.sm,
        backgroundColor: active ? theme.colors.background : 'transparent',
      }}
    >
      <Text variant="label" color={active ? 'primary' : 'textMuted'}>
        {label}
      </Text>
    </Pressable>
  );
}
