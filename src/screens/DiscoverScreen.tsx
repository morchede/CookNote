import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, ScrollView, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { Button, Text } from '@/components/atoms';
import CategoryTile from '@/components/molecules/CategoryTile';
import Chip from '@/components/molecules/Chip';
import RecipeCard from '@/components/molecules/RecipeCard';
import SearchBar from '@/components/molecules/SearchBar';
import StateMessage from '@/components/molecules/StateMessage';
import RecipeList from '@/components/organisms/RecipeList';
import { useDebounce } from '@/hooks/useDebounce';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme/ThemeContext';
import type { Category, Recipe } from '@/types';
import { DIFFICULTIES, DIFFICULTY_LABELS } from '@/utils/categories';
import {
  buildCategoryTiles,
  DURATION_OPTIONS,
  filterRecipes,
  hasActiveFilters,
  NO_FILTERS,
  type RecipeFilters,
} from '@/utils/recipeFilters';

type Props = {
  onOpenRecipe: (recipeId: string) => void;
  onOpenCategory: (category: Category) => void;
};

type SearchState = {
  status: 'idle' | 'loading' | 'success' | 'error';
  results: Recipe[];
  error: string | null;
};

const IDLE_SEARCH: SearchState = { status: 'idle', results: [], error: null };
const DEBOUNCE_MS = 400;

export default function DiscoverScreen({ onOpenRecipe, onOpenCategory }: Props) {
  const { theme } = useTheme();
  const { spacing } = theme;

  // Plusieurs valeurs lues d'un coup : useShallow évite un rendu à chaque changement d'un autre champ.
  const { catalog, dailyRecipe, status, error } = useRecipesStore(
    useShallow((s) => ({ catalog: s.catalog, dailyRecipe: s.dailyRecipe, status: s.status, error: s.error })),
  );
  const loadDaily = useRecipesStore((s) => s.loadDaily);
  const retry = useRecipesStore((s) => s.retry);
  const searchRecipes = useRecipesStore((s) => s.searchRecipes);

  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<RecipeFilters>(NO_FILTERS);
  const [search, setSearch] = useState<SearchState>(IDLE_SEARCH);
  const [retryKey, setRetryKey] = useState(0);

  const trimmed = query.trim();
  const debouncedQuery = useDebounce(trimmed, DEBOUNCE_MS);

  // Une requête par recherche stabilisée (pas une par frappe). Le drapeau `cancelled` ignore la réponse
  // d'une requête devenue obsolète : l'utilisateur a retapé quelque chose entre-temps.
  useEffect(() => {
    if (debouncedQuery === '') {
      setSearch(IDLE_SEARCH);
      return undefined;
    }
    let cancelled = false;
    setSearch((previous) => ({ ...previous, status: 'loading', error: null }));
    searchRecipes(debouncedQuery).then(
      (results) => {
        if (!cancelled) setSearch({ status: 'success', results, error: null });
      },
      (failure: unknown) => {
        if (!cancelled) {
          setSearch({
            status: 'error',
            results: [],
            error: failure instanceof Error ? failure.message : 'Erreur inconnue.',
          });
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, searchRecipes, retryKey]);

  const catalogReady = catalog.length > 0;
  const tiles = useMemo(() => buildCategoryTiles(catalog), [catalog]);

  const searching = trimmed !== '';
  const showResults = searching || hasActiveFilters(filters);

  // Filtres appliqués en mémoire sur les résultats : changer un filtre ne relance aucune requête.
  const baseResults = searching ? search.results : catalog;
  const results = useMemo(() => filterRecipes(baseResults, filters), [baseResults, filters]);

  const resultsStatus = searching
    ? trimmed !== debouncedQuery
      ? 'loading'
      : search.status
    : catalogReady
      ? 'success'
      : status;
  const resultsError = searching ? search.error : error;

  const toggleDifficulty = (difficulty: RecipeFilters['difficulty']) =>
    setFilters((current) => ({ ...current, difficulty: current.difficulty === difficulty ? null : difficulty }));
  const toggleDuration = (maxDuration: RecipeFilters['maxDuration']) =>
    setFilters((current) => ({ ...current, maxDuration: current.maxDuration === maxDuration ? null : maxDuration }));

  const dailySection = (
    <View style={{ gap: spacing.sm, marginBottom: spacing.md }}>
      <Text variant="title">Recette du jour</Text>
      {dailyRecipe ? (
        <RecipeCard recipe={dailyRecipe} onPress={onOpenRecipe} hero />
      ) : status === 'loading' ? (
        <ActivityIndicator color={theme.colors.primary} />
      ) : status === 'error' ? (
        <View style={{ gap: spacing.sm }}>
          <Text color="error">{error ?? 'Impossible de charger la recette du jour.'}</Text>
          <Button title="Réessayer" variant="secondary" onPress={() => void loadDaily()} />
        </View>
      ) : null}
      {dailyRecipe ? (
        <Button
          title="Une autre recette"
          variant="secondary"
          loading={status === 'loading'}
          onPress={() => void loadDaily()}
        />
      ) : null}
      <Text variant="subtitle" style={{ marginTop: spacing.md }}>
        Catégories
      </Text>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <View style={{ padding: spacing.md, gap: spacing.sm }}>
        <SearchBar value={query} onChangeText={setQuery} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
          {DIFFICULTIES.map((difficulty) => (
            <Chip
              key={difficulty}
              label={DIFFICULTY_LABELS[difficulty]}
              active={filters.difficulty === difficulty}
              onPress={() => toggleDifficulty(difficulty)}
            />
          ))}
          {DURATION_OPTIONS.map((minutes) => (
            <Chip
              key={minutes}
              label={`≤ ${minutes} min`}
              active={filters.maxDuration === minutes}
              onPress={() => toggleDuration(minutes)}
            />
          ))}
        </ScrollView>
      </View>

      {showResults ? (
        <RecipeList
          recipes={results}
          status={resultsStatus}
          error={resultsError}
          onRetry={() => (searching ? setRetryKey((key) => key + 1) : void retry())}
          onPressRecipe={onOpenRecipe}
          emptyTitle="Aucune recette trouvée"
          emptyMessage="Essayez un autre mot-clé ou modifiez les filtres."
        />
      ) : !catalogReady ? (
        status === 'error' ? (
          <StateMessage kind="error" message={error ?? undefined} onRetry={() => void retry()} />
        ) : status === 'success' ? (
          <StateMessage kind="empty" title="Le catalogue est vide" />
        ) : (
          <StateMessage kind="loading" message="Chargement des recettes…" />
        )
      ) : (
        <FlatList
          data={tiles}
          keyExtractor={(tile) => tile.category}
          numColumns={2}
          columnWrapperStyle={{ gap: spacing.md }}
          contentContainerStyle={{ paddingHorizontal: spacing.md, paddingBottom: spacing.lg, gap: spacing.md }}
          ListHeaderComponent={dailySection}
          renderItem={({ item }) => <CategoryTile category={item.category} count={item.count} onPress={onOpenCategory} />}
        />
      )}
    </View>
  );
}
