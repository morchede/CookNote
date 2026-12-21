import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { useCurrentUserId } from '@/hooks/useCurrentUserId';
import { selectIsFavorite, useFavoritesStore } from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '@/utils/categories';
import { scaleQuantity } from '@/utils/scaleQuantity';

type Props = {
  recipeId: string;
};

const MIN_SERVINGS = 1;
const MAX_SERVINGS = 8;

/** Photo choisie par l'utilisateur (URI) et non image du catalogue (nom de fichier). */
function isPhotoUri(image: string): boolean {
  return image.startsWith('file:') || image.startsWith('content:');
}

/** 2 → « 2 », 0.5 → « 0.5 », 0.33 → « 0.33 ». */
function displayQuantity(value: number): string {
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(2)));
}

// TODO(J5) : remplacer par useShoppingStore((s) => s.addFromRecipe) dès que le store d'Emna est fusionné.
function addToShoppingList(userId: string, recipeTitle: string, servings: number): void {
  Alert.alert('Courses', `« ${recipeTitle} » pour ${servings} personne(s) sera ajoutée quand le store Courses sera branché.`);
  void userId;
}

export default function RecipeDetailScreen({ recipeId }: Props) {
  const userId = useCurrentUserId();

  // Plusieurs valeurs lues d'un coup : useShallow évite un rendu à chaque changement d'un autre champ.
  const { recipe, status, error } = useRecipesStore(
    useShallow((s) => ({ recipe: s.selectedRecipe, status: s.detailStatus, error: s.detailError })),
  );
  const loadRecipe = useRecipesStore((s) => s.loadRecipe);

  const isFavorite = useFavoritesStore(selectIsFavorite(userId, recipeId));
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);

  // État local : jamais écrit dans un store. null = valeur par défaut de la recette.
  const [chosenServings, setChosenServings] = useState<number | null>(null);

  useEffect(() => {
    setChosenServings(null);
    void loadRecipe(recipeId, userId);
  }, [recipeId, userId, loadRecipe]);

  if (status === 'loading' || status === 'idle') {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.muted}>Chargement de la recette…</Text>
      </View>
    );
  }

  if (status === 'error' || !recipe) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>
          {error?.kind === 'not-found' ? 'Recette introuvable' : 'Une erreur est survenue'}
        </Text>
        <Text style={styles.muted}>
          {error?.kind === 'not-found'
            ? `Aucune recette ne correspond à l'identifiant « ${error.recipeId} ».`
            : (error?.message ?? 'Impossible de charger la recette.')}
        </Text>
        {error?.kind !== 'not-found' ? (
          <Pressable style={styles.button} onPress={() => void loadRecipe(recipeId, userId)}>
            <Text style={styles.buttonText}>Réessayer</Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  const servings = Math.min(MAX_SERVINGS, Math.max(MIN_SERVINGS, chosenServings ?? recipe.servings));

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Photo d'une recette créée (URI). TODO : image par défaut du catalogue (nom de fichier). */}
      {isPhotoUri(recipe.image) ? (
        <Image source={{ uri: recipe.image }} style={styles.image} resizeMode="cover" />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Text style={styles.imageText}>{recipe.title.charAt(0)}</Text>
        </View>
      )}

      <View style={styles.titleRow}>
        <Text style={styles.title}>{recipe.title}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          disabled={userId === null}
          onPress={() => userId !== null && toggleFavorite(userId, recipe.id)}
        >
          <Text style={[styles.heart, isFavorite && styles.heartActive]}>{isFavorite ? '♥' : '♡'}</Text>
        </Pressable>
      </View>

      <Text style={styles.meta}>
        {CATEGORY_LABELS[recipe.category]} · {DIFFICULTY_LABELS[recipe.difficulty]} · {recipe.durationMin} min
      </Text>

      {/* TODO : remplacer par le ServingsStepper d'Emna. */}
      <View style={styles.stepper}>
        <Text style={styles.sectionTitle}>Personnes</Text>
        <View style={styles.stepperControls}>
          <Pressable
            style={[styles.stepperButton, servings <= MIN_SERVINGS && styles.disabled]}
            disabled={servings <= MIN_SERVINGS}
            onPress={() => setChosenServings(servings - 1)}
          >
            <Text style={styles.stepperText}>−</Text>
          </Pressable>
          <Text style={styles.servings}>{servings}</Text>
          <Pressable
            style={[styles.stepperButton, servings >= MAX_SERVINGS && styles.disabled]}
            disabled={servings >= MAX_SERVINGS}
            onPress={() => setChosenServings(servings + 1)}
          >
            <Text style={styles.stepperText}>+</Text>
          </Pressable>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Ingrédients</Text>
      {recipe.ingredients.map((ingredient) => (
        <Text key={ingredient.name} style={styles.line}>
          • {displayQuantity(scaleQuantity(ingredient.quantity, recipe.servings, servings))} {ingredient.unit}{' '}
          {ingredient.name}
        </Text>
      ))}

      <Text style={styles.sectionTitle}>Étapes</Text>
      {recipe.steps.map((step, index) => (
        <Text key={`${index}-${step}`} style={styles.line}>
          {index + 1}. {step}
        </Text>
      ))}

      <Pressable
        style={[styles.button, userId === null && styles.disabled]}
        disabled={userId === null}
        onPress={() => userId !== null && addToShoppingList(userId, recipe.title, servings)}
      >
        <Text style={styles.buttonText}>Ajouter à ma liste de courses</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 8 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  muted: { color: '#666', textAlign: 'center' },
  errorTitle: { fontSize: 18, fontWeight: '700' },
  image: { height: 160, borderRadius: 12 },
  imagePlaceholder: { height: 160, borderRadius: 12, backgroundColor: '#ffe0b2', alignItems: 'center', justifyContent: 'center' },
  imageText: { fontSize: 64, color: '#e65100', fontWeight: '700' },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  title: { fontSize: 24, fontWeight: '700', flex: 1 },
  heart: { fontSize: 32, color: '#999', paddingHorizontal: 8 },
  heartActive: { color: '#d32f2f' },
  meta: { color: '#555', marginBottom: 8 },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 8 },
  stepperControls: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  stepperButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#e65100', alignItems: 'center', justifyContent: 'center' },
  stepperText: { color: '#fff', fontSize: 22, fontWeight: '700' },
  servings: { fontSize: 20, fontWeight: '700', minWidth: 24, textAlign: 'center' },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginTop: 12 },
  line: { fontSize: 16, lineHeight: 24 },
  button: { backgroundColor: '#e65100', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 20 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  disabled: { opacity: 0.4 },
});
