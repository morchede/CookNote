import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import PhotoPicker from '@/components/molecules/PhotoPicker';
import { useCurrentUserId } from '@/hooks/useCurrentUserId';
import { useRecipesStore } from '@/store/useRecipesStore';
import { CATEGORIES, CATEGORY_LABELS, DIFFICULTIES, DIFFICULTY_LABELS } from '@/utils/categories';
import { deletePhoto, isTemporaryUri, persistPhoto } from '@/utils/photoStorage';
import {
  draftFromRecipe,
  emptyDraft,
  newIngredientDraft,
  newStepDraft,
  validateDraft,
  type IngredientDraft,
  type RecipeDraft,
} from '@/utils/recipeDraft';

type Props = {
  /** Absent : création. Présent : modification d'une recette créée par l'utilisateur. */
  recipeId?: string;
  /** Appelé après l'enregistrement (la navigation revient en arrière). */
  onDone: (recipeId: string) => void;
};

export default function RecipeFormScreen({ recipeId, onDone }: Props) {
  const userId = useCurrentUserId();
  const existing = useRecipesStore((s) =>
    userId !== null && recipeId !== undefined ? s.customRecipes[userId]?.find((r) => r.id === recipeId) : undefined,
  );
  const addCustomRecipe = useRecipesStore((s) => s.addCustomRecipe);
  const updateCustomRecipe = useRecipesStore((s) => s.updateCustomRecipe);

  const [draft, setDraft] = useState<RecipeDraft>(() => (existing ? draftFromRecipe(existing) : emptyDraft()));
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  // Les erreurs s'affichent après la première tentative d'envoi, puis se mettent à jour en direct.
  const validation = useMemo(() => validateDraft(draft), [draft]);
  const errors = submitted ? validation.errors : null;

  if (recipeId !== undefined && !existing) {
    return (
      <View style={styles.center}>
        <Text style={styles.sectionTitle}>Recette introuvable</Text>
        <Text style={styles.muted}>Cette recette n'existe pas dans vos recettes créées.</Text>
      </View>
    );
  }

  const update = <K extends keyof RecipeDraft>(key: K, value: RecipeDraft[K]) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  const updateIngredient = (key: string, patch: Partial<IngredientDraft>) =>
    setDraft((prev) => ({
      ...prev,
      ingredients: prev.ingredients.map((row) => (row.key === key ? { ...row, ...patch } : row)),
    }));

  const handleSubmit = async () => {
    setSubmitted(true);
    if (userId === null || validation.input === null || saving) return;
    setSaving(true);
    try {
      // La photo choisie est une URI temporaire (cache) : on la copie dans le dossier documents
      // et on ne stocke que le nom de fichier, qui reste valide après un redémarrage.
      const image = isTemporaryUri(validation.input.image)
        ? await persistPhoto(validation.input.image)
        : validation.input.image;
      const input = { ...validation.input, image };

      if (existing) {
        updateCustomRecipe(userId, existing.id, input);
        if (existing.image !== image) void deletePhoto(existing.image);
        setSaving(false);
        onDone(existing.id);
      } else {
        const newId = addCustomRecipe(userId, input);
        setSaving(false);
        onDone(newId);
      }
    } catch {
      setSaving(false);
      Alert.alert('Photo', "Impossible d'enregistrer la photo. Réessayez ou choisissez une autre image.");
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.heading}>{existing ? 'Modifier la recette' : 'Nouvelle recette'}</Text>

        <Label text="Titre" />
        <TextInput style={[styles.input, errors?.title ? styles.inputError : null]} value={draft.title} onChangeText={(t) => update('title', t)} />
        <FieldError message={errors?.title ?? null} />

        <Label text="Catégorie" />
        <View style={styles.chips}>
          {CATEGORIES.map((category) => (
            <Chip key={category} label={CATEGORY_LABELS[category]} active={draft.category === category} onPress={() => update('category', category)} />
          ))}
        </View>

        <Label text="Difficulté" />
        <View style={styles.chips}>
          {DIFFICULTIES.map((difficulty) => (
            <Chip key={difficulty} label={DIFFICULTY_LABELS[difficulty]} active={draft.difficulty === difficulty} onPress={() => update('difficulty', difficulty)} />
          ))}
        </View>

        <View style={styles.row}>
          <View style={styles.half}>
            <Label text="Durée (min)" />
            <TextInput style={[styles.input, errors?.durationMin ? styles.inputError : null]} value={draft.durationMin} onChangeText={(t) => update('durationMin', t)} keyboardType="number-pad" />
            <FieldError message={errors?.durationMin ?? null} />
          </View>
          <View style={styles.half}>
            <Label text="Personnes (1 à 8)" />
            <TextInput style={[styles.input, errors?.servings ? styles.inputError : null]} value={draft.servings} onChangeText={(t) => update('servings', t)} keyboardType="number-pad" />
            <FieldError message={errors?.servings ?? null} />
          </View>
        </View>

        <Label text="Photo" />
        <PhotoPicker value={draft.image} onChange={(uri) => update('image', uri)} />

        <Text style={styles.sectionTitle}>Ingrédients</Text>
        <FieldError message={errors?.ingredients ?? null} />
        {draft.ingredients.map((row) => {
          const rowErrors = errors?.ingredientRows[row.key];
          return (
            <View key={row.key} style={styles.dynamicRow}>
              <View style={styles.ingredientFields}>
                <TextInput style={[styles.input, styles.name, rowErrors?.name ? styles.inputError : null]} placeholder="Nom" value={row.name} onChangeText={(t) => updateIngredient(row.key, { name: t })} />
                <TextInput style={[styles.input, styles.quantity, rowErrors?.quantity ? styles.inputError : null]} placeholder="Qté" value={row.quantity} onChangeText={(t) => updateIngredient(row.key, { quantity: t })} keyboardType="decimal-pad" />
                <TextInput style={[styles.input, styles.unit]} placeholder="Unité" value={row.unit} onChangeText={(t) => updateIngredient(row.key, { unit: t })} />
                <Pressable accessibilityLabel="Supprimer l'ingrédient" onPress={() => setDraft((p) => ({ ...p, ingredients: p.ingredients.filter((r) => r.key !== row.key) }))}>
                  <Text style={styles.remove}>✕</Text>
                </Pressable>
              </View>
              <FieldError message={rowErrors?.name ?? rowErrors?.quantity ?? null} />
            </View>
          );
        })}
        <Pressable onPress={() => setDraft((p) => ({ ...p, ingredients: [...p.ingredients, newIngredientDraft()] }))}>
          <Text style={styles.add}>+ Ajouter un ingrédient</Text>
        </Pressable>

        <Text style={styles.sectionTitle}>Étapes</Text>
        <FieldError message={errors?.steps ?? null} />
        {draft.steps.map((row, index) => (
          <View key={row.key} style={styles.dynamicRow}>
            <View style={styles.ingredientFields}>
              <Text style={styles.stepNumber}>{index + 1}.</Text>
              <TextInput
                style={[styles.input, styles.stepInput, errors?.stepRows[row.key] ? styles.inputError : null]}
                placeholder="Décrivez l'étape"
                value={row.text}
                multiline
                onChangeText={(t) => setDraft((p) => ({ ...p, steps: p.steps.map((s) => (s.key === row.key ? { ...s, text: t } : s)) }))}
              />
              <Pressable accessibilityLabel="Supprimer l'étape" onPress={() => setDraft((p) => ({ ...p, steps: p.steps.filter((s) => s.key !== row.key) }))}>
                <Text style={styles.remove}>✕</Text>
              </Pressable>
            </View>
            <FieldError message={errors?.stepRows[row.key] ?? null} />
          </View>
        ))}
        <Pressable onPress={() => setDraft((p) => ({ ...p, steps: [...p.steps, newStepDraft()] }))}>
          <Text style={styles.add}>+ Ajouter une étape</Text>
        </Pressable>

        <Pressable style={[styles.submit, saving && styles.saving]} onPress={() => void handleSubmit()} disabled={saving}>
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitText}>{existing ? 'Enregistrer les modifications' : 'Créer la recette'}</Text>
          )}
        </Pressable>
        {submitted && validation.input === null ? (
          <Text style={styles.error}>Corrigez les champs en rouge pour continuer.</Text>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Label({ text }: { text: string }) {
  return <Text style={styles.label}>{text}</Text>;
}

function FieldError({ message }: { message: string | null }) {
  return message ? <Text style={styles.error}>{message}</Text> : null;
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable style={[styles.chip, active && styles.chipActive]} onPress={onPress}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: 16, gap: 6, paddingBottom: 48 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 8 },
  heading: { fontSize: 24, fontWeight: '700', marginBottom: 8 },
  label: { fontSize: 14, fontWeight: '600', marginTop: 8 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginTop: 16 },
  muted: { color: '#666', textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#bbb', borderRadius: 8, padding: 10, fontSize: 16 },
  inputError: { borderColor: '#c62828' },
  error: { color: '#c62828', fontSize: 13 },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 16, backgroundColor: '#eee' },
  chipActive: { backgroundColor: '#e65100' },
  chipText: { color: '#333' },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  dynamicRow: { gap: 2 },
  ingredientFields: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { flex: 3 },
  quantity: { flex: 1.3 },
  unit: { flex: 1.5 },
  stepNumber: { fontWeight: '700', width: 22 },
  stepInput: { flex: 1, minHeight: 44 },
  remove: { fontSize: 18, color: '#c62828', paddingHorizontal: 6 },
  add: { color: '#e65100', fontWeight: '600', marginTop: 6 },
  submit: { backgroundColor: '#e65100', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 24 },
  saving: { opacity: 0.6 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
