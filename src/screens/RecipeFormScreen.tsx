import { useMemo, useState } from 'react';
import { Alert, Pressable, TextInput, View, type TextInputProps } from 'react-native';
import { Button, Input, Text } from '@/components/atoms';
import Chip from '@/components/molecules/Chip';
import PhotoPicker from '@/components/molecules/PhotoPicker';
import StateMessage from '@/components/molecules/StateMessage';
import { useCurrentUserId } from '@/hooks/useCurrentUserId';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme/ThemeContext';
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
  /** Appelé après l'enregistrement (la navigation passe au détail). */
  onDone: (recipeId: string) => void;
};

export default function RecipeFormScreen({ recipeId, onDone }: Props) {
  const { theme } = useTheme();
  const { spacing } = theme;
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
    return <StateMessage kind="empty" title="Recette introuvable" message="Cette recette n'existe pas dans vos recettes créées." />;
  }

  const update = <K extends keyof RecipeDraft>(key: K, value: RecipeDraft[K]) =>
    setDraft((previous) => ({ ...previous, [key]: value }));

  const updateIngredient = (key: string, patch: Partial<IngredientDraft>) =>
    setDraft((previous) => ({
      ...previous,
      ingredients: previous.ingredients.map((row) => (row.key === key ? { ...row, ...patch } : row)),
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
    <View style={{ gap: spacing.md }}>
      <Input label="Titre" value={draft.title} onChangeText={(text) => update('title', text)} error={errors?.title ?? null} />

      <View style={{ gap: spacing.sm }}>
        <Text variant="label">Catégorie</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {CATEGORIES.map((category) => (
            <Chip key={category} label={CATEGORY_LABELS[category]} active={draft.category === category} onPress={() => update('category', category)} />
          ))}
        </View>
      </View>

      <View style={{ gap: spacing.sm }}>
        <Text variant="label">Difficulté</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {DIFFICULTIES.map((difficulty) => (
            <Chip
              key={difficulty}
              label={DIFFICULTY_LABELS[difficulty]}
              active={draft.difficulty === difficulty}
              onPress={() => update('difficulty', difficulty)}
            />
          ))}
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <View style={{ flex: 1 }}>
          <Input
            label="Durée (min)"
            value={draft.durationMin}
            onChangeText={(text) => update('durationMin', text)}
            keyboardType="number-pad"
            error={errors?.durationMin ?? null}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Input
            label="Personnes (1 à 8)"
            value={draft.servings}
            onChangeText={(text) => update('servings', text)}
            keyboardType="number-pad"
            error={errors?.servings ?? null}
          />
        </View>
      </View>

      <View style={{ gap: spacing.sm }}>
        <Text variant="label">Photo</Text>
        <PhotoPicker value={draft.image} onChange={(uri) => update('image', uri)} />
      </View>

      <View style={{ gap: spacing.sm }}>
        <Text variant="subtitle">Ingrédients</Text>
        {errors?.ingredients ? (
          <Text variant="caption" color="error" accessibilityRole="alert">
            {errors.ingredients}
          </Text>
        ) : null}
        {draft.ingredients.map((row) => {
          const rowErrors = errors?.ingredientRows[row.key];
          return (
            <View key={row.key} style={{ gap: spacing.xs }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                <RowInput
                  label="Nom de l'ingrédient"
                  placeholder="Nom"
                  value={row.name}
                  onChangeText={(text) => updateIngredient(row.key, { name: text })}
                  invalid={Boolean(rowErrors?.name)}
                  style={{ flex: 3 }}
                />
                <RowInput
                  label="Quantité"
                  placeholder="Qté"
                  value={row.quantity}
                  onChangeText={(text) => updateIngredient(row.key, { quantity: text })}
                  keyboardType="decimal-pad"
                  invalid={Boolean(rowErrors?.quantity)}
                  style={{ flex: 1.3 }}
                />
                <RowInput
                  label="Unité"
                  placeholder="Unité"
                  value={row.unit}
                  onChangeText={(text) => updateIngredient(row.key, { unit: text })}
                  invalid={false}
                  style={{ flex: 1.5 }}
                />
                <RemoveButton
                  label="Supprimer l'ingrédient"
                  onPress={() => setDraft((previous) => ({ ...previous, ingredients: previous.ingredients.filter((r) => r.key !== row.key) }))}
                />
              </View>
              {rowErrors?.name ?? rowErrors?.quantity ? (
                <Text variant="caption" color="error" accessibilityRole="alert">
                  {rowErrors?.name ?? rowErrors?.quantity}
                </Text>
              ) : null}
            </View>
          );
        })}
        <Button
          title="+ Ajouter un ingrédient"
          variant="ghost"
          onPress={() => setDraft((previous) => ({ ...previous, ingredients: [...previous.ingredients, newIngredientDraft()] }))}
        />
      </View>

      <View style={{ gap: spacing.sm }}>
        <Text variant="subtitle">Étapes</Text>
        {errors?.steps ? (
          <Text variant="caption" color="error" accessibilityRole="alert">
            {errors.steps}
          </Text>
        ) : null}
        {draft.steps.map((row, index) => (
          <View key={row.key} style={{ gap: spacing.xs }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <Text variant="label" style={{ width: 24 }}>{`${index + 1}.`}</Text>
              <RowInput
                label={`Étape ${index + 1}`}
                placeholder="Décrivez l'étape"
                value={row.text}
                onChangeText={(text) =>
                  setDraft((previous) => ({ ...previous, steps: previous.steps.map((s) => (s.key === row.key ? { ...s, text } : s)) }))
                }
                invalid={Boolean(errors?.stepRows[row.key])}
                multiline
                style={{ flex: 1 }}
              />
              <RemoveButton
                label="Supprimer l'étape"
                onPress={() => setDraft((previous) => ({ ...previous, steps: previous.steps.filter((s) => s.key !== row.key) }))}
              />
            </View>
            {errors?.stepRows[row.key] ? (
              <Text variant="caption" color="error" accessibilityRole="alert">
                {errors.stepRows[row.key]}
              </Text>
            ) : null}
          </View>
        ))}
        <Button
          title="+ Ajouter une étape"
          variant="ghost"
          onPress={() => setDraft((previous) => ({ ...previous, steps: [...previous.steps, newStepDraft()] }))}
        />
      </View>

      <Button
        title={existing ? 'Enregistrer les modifications' : 'Créer la recette'}
        loading={saving}
        onPress={() => void handleSubmit()}
        style={{ marginTop: spacing.md }}
      />
      {submitted && validation.input === null ? (
        <Text variant="caption" color="error">
          Corrigez les champs en rouge pour continuer.
        </Text>
      ) : null}
    </View>
  );
}

/** Champ compact des lignes d'ingrédient et d'étape (l'atome Input, avec son libellé, serait trop haut). */
function RowInput({
  label,
  invalid,
  style,
  ...props
}: Omit<TextInputProps, 'style'> & { label: string; invalid: boolean; style: { flex: number } }) {
  const { theme } = useTheme();
  const { colors, radius, typography } = theme;
  return (
    <TextInput
      {...props}
      accessibilityLabel={label}
      placeholderTextColor={colors.textMuted}
      style={[
        style,
        {
          minHeight: 48,
          paddingHorizontal: 10,
          color: colors.text,
          fontSize: typography.body.fontSize,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderRadius: radius.md,
          borderColor: invalid ? colors.error : colors.border,
        },
      ]}
    />
  );
}

function RemoveButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={8} onPress={onPress} style={{ padding: 6 }}>
      <Text color="error" style={{ fontSize: 18 }}>
        ✕
      </Text>
    </Pressable>
  );
}
