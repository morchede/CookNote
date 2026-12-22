import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { useCurrentUserId } from '@/hooks/useCurrentUserId';
import { selectFavoriteIds, useFavoritesStore } from '@/store/useFavoritesStore';
import { selectCustomRecipes, useRecipesStore } from '@/store/useRecipesStore';
import type { Recipe } from '@/types';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '@/utils/categories';
import { deletePhoto } from '@/utils/photoStorage';

type Props = {
  onOpenRecipe: (recipeId: string) => void;
  onCreate: () => void;
  onEdit: (recipeId: string) => void;
};

type Segment = 'favorites' | 'created';

export default function MyRecipesScreen({ onOpenRecipe, onCreate, onEdit }: Props) {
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
  const catalogLoading = segment === 'favorites' && favorites.length === 0 && favoriteIds.length > 0 && status === 'loading';
  const catalogFailed = segment === 'favorites' && favorites.length === 0 && favoriteIds.length > 0 && status === 'error';

  return (
    <View style={styles.container}>
      <View style={styles.segments}>
        <SegmentButton label="Favoris" active={segment === 'favorites'} onPress={() => setSegment('favorites')} />
        <SegmentButton label="Créées par moi" active={segment === 'created'} onPress={() => setSegment('created')} />
      </View>

      {segment === 'created' ? (
        <Pressable style={styles.createButton} onPress={onCreate}>
          <Text style={styles.createText}>+ Nouvelle recette</Text>
        </Pressable>
      ) : null}

      {catalogLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" />
        </View>
      ) : catalogFailed ? (
        <View style={styles.center}>
          <Text style={styles.emptyTitle}>Impossible de charger vos favoris</Text>
          <Pressable style={styles.createButton} onPress={() => void retry()}>
            <Text style={styles.createText}>Réessayer</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(recipe) => recipe.id}
          contentContainerStyle={data.length === 0 ? styles.emptyContainer : styles.list}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyTitle}>
                {segment === 'favorites' ? "Pas encore de favori" : "Vous n'avez créé aucune recette"}
              </Text>
              <Text style={styles.muted}>
                {segment === 'favorites'
                  ? 'Touchez le cœur sur une recette pour la retrouver ici.'
                  : 'Touchez « Nouvelle recette » pour écrire la vôtre.'}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable style={styles.card} onPress={() => onOpenRecipe(item.id)}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.muted}>
                {CATEGORY_LABELS[item.category]} · {DIFFICULTY_LABELS[item.difficulty]} · {item.durationMin} min
              </Text>
              {segment === 'created' ? (
                <View style={styles.cardActions}>
                  <Pressable onPress={() => onEdit(item.id)}>
                    <Text style={styles.action}>Modifier</Text>
                  </Pressable>
                  <Pressable onPress={() => confirmDelete(item)}>
                    <Text style={[styles.action, styles.danger]}>Supprimer</Text>
                  </Pressable>
                </View>
              ) : null}
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

function SegmentButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable style={[styles.segment, active && styles.segmentActive]} onPress={onPress}>
      <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  segments: { flexDirection: 'row', backgroundColor: '#eee', borderRadius: 10, padding: 4 },
  segment: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  segmentActive: { backgroundColor: '#fff' },
  segmentText: { color: '#666', fontWeight: '600' },
  segmentTextActive: { color: '#e65100' },
  createButton: { backgroundColor: '#e65100', padding: 12, borderRadius: 8, alignItems: 'center' },
  createText: { color: '#fff', fontWeight: '600' },
  list: { gap: 10 },
  emptyContainer: { flexGrow: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24 },
  emptyTitle: { fontSize: 17, fontWeight: '700', textAlign: 'center' },
  muted: { color: '#666', textAlign: 'center' },
  card: { backgroundColor: '#fafafa', borderRadius: 10, padding: 14, gap: 4, borderWidth: 1, borderColor: '#eee' },
  cardTitle: { fontSize: 17, fontWeight: '700' },
  cardActions: { flexDirection: 'row', gap: 20, marginTop: 8 },
  action: { color: '#e65100', fontWeight: '600' },
  danger: { color: '#c62828' },
});
