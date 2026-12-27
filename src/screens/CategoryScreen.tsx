import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import RecipeList from '@/components/organisms/RecipeList';
import { useRecipesStore } from '@/store/useRecipesStore';
import type { Category } from '@/types';
import { CATEGORY_LABELS } from '@/utils/categories';

type Props = {
  category: Category;
  onOpenRecipe: (recipeId: string) => void;
};

export default function CategoryScreen({ category, onOpenRecipe }: Props) {
  const { catalog, status, error } = useRecipesStore(
    useShallow((s) => ({ catalog: s.catalog, status: s.status, error: s.error })),
  );
  const retry = useRecipesStore((s) => s.retry);

  const recipes = useMemo(() => catalog.filter((recipe) => recipe.category === category), [catalog, category]);

  return (
    <RecipeList
      recipes={recipes}
      status={catalog.length > 0 ? 'success' : status}
      error={error}
      onRetry={() => void retry()}
      onPressRecipe={onOpenRecipe}
      emptyTitle={`Aucune recette dans « ${CATEGORY_LABELS[category]} »`}
      emptyMessage="Ce rayon est encore vide."
    />
  );
}
