import { useEffect, useMemo, useState } from 'react';
import { Alert, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { Button, Input, Text } from '@/components/atoms';
import PhotoPicker from '@/components/molecules/PhotoPicker';
import RatingStars from '@/components/molecules/RatingStars';
import RecipePickerModal from '@/components/organisms/RecipePickerModal';
import { useCurrentUserId } from '@/hooks/useCurrentUserId';
import { useJournalStore } from '@/store/useJournalStore';
import { selectCustomRecipes, useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme/ThemeContext';
import type { Recipe } from '@/types';
import { isoToInput, todayIso } from '@/utils/dates';
import { type JournalDraft, validateJournalDraft } from '@/utils/journalDraft';
import { isTemporaryUri, persistPhoto } from '@/utils/photoStorage';

type Props = {
  /** Recette présélectionnée (ex. après le scan d'un QR code). */
  recipeId?: string;
  /** Si fourni : affiche un bouton « Scanner le QR code d'une recette ». */
  onScan?: () => void;
  /** Appelé après l'enregistrement, avec l'identifiant de la nouvelle entrée. */
  onDone: (entryId: string) => void;
};

export default function NewEntryScreen({ recipeId, onScan, onDone }: Props) {
  const { theme } = useTheme();
  const { colors, spacing } = theme;
  const userId = useCurrentUserId();
  const addEntry = useJournalStore((s) => s.addEntry);
  const catalog = useRecipesStore(useShallow((s) => s.catalog));
  const custom = useRecipesStore(selectCustomRecipes(userId));

  // Recettes proposables : catalogue + recettes créées par l'utilisateur.
  const recipes = useMemo<Recipe[]>(() => [...catalog, ...custom], [catalog, custom]);
  const preselected = recipeId !== undefined ? recipes.find((r) => r.id === recipeId) : undefined;

  const [draft, setDraft] = useState<JournalDraft>(() => ({
    recipeId: preselected?.id ?? null,
    recipeTitle: preselected?.title ?? '',
    date: isoToInput(todayIso()),
    rating: 0,
    comment: '',
    photo: '',
  }));
  // Retour du scan d'un QR code : « Nouvelle entrée » est déjà ouverte, seul son paramètre recipeId change.
  const preselectedId = preselected?.id;
  const preselectedTitle = preselected?.title;
  useEffect(() => {
    if (preselectedId === undefined || preselectedTitle === undefined) return;
    setDraft((previous) =>
      previous.recipeId === preselectedId ? previous : { ...previous, recipeId: preselectedId, recipeTitle: preselectedTitle },
    );
  }, [preselectedId, preselectedTitle]);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  // Les erreurs s'affichent après la première tentative d'envoi, puis se mettent à jour en direct.
  const validation = useMemo(() => validateJournalDraft(draft), [draft]);
  const errors = submitted ? validation.errors : null;

  const update = <K extends keyof JournalDraft>(key: K, value: JournalDraft[K]) =>
    setDraft((previous) => ({ ...previous, [key]: value }));

  const handleSubmit = async () => {
    setSubmitted(true);
    if (userId === null || validation.input === null || saving) return;
    setSaving(true);
    try {
      // La photo est une URI temporaire : on la copie dans le dossier documents et on stocke son nom.
      const photo = validation.input.photo !== undefined && isTemporaryUri(validation.input.photo)
        ? await persistPhoto(validation.input.photo)
        : validation.input.photo;
      const entryId = addEntry(userId, { ...validation.input, ...(photo !== undefined ? { photo } : {}) });
      setSaving(false);
      onDone(entryId);
    } catch {
      setSaving(false);
      Alert.alert('Photo', "Impossible d'enregistrer la photo. Réessayez ou choisissez une autre image.");
    }
  };

  return (
    <View style={{ gap: spacing.md }}>
      <View style={{ gap: spacing.sm }}>
        <Text variant="label">Recette</Text>
        <Button
          title={draft.recipeId === null ? 'Choisir une recette' : draft.recipeTitle}
          variant="secondary"
          onPress={() => setPickerOpen(true)}
        />
        {onScan ? <Button title="Scanner le QR code d'une recette" variant="ghost" onPress={onScan} /> : null}
        {errors?.recipe ? (
          <Text variant="caption" color="error" accessibilityRole="alert">
            {errors.recipe}
          </Text>
        ) : null}
      </View>

      <Input
        label="Date (JJ/MM/AAAA)"
        value={draft.date}
        onChangeText={(text) => update('date', text)}
        keyboardType="numbers-and-punctuation"
        error={errors?.date ?? null}
      />

      <View style={{ gap: spacing.sm }}>
        <Text variant="label">Note</Text>
        <RatingStars value={draft.rating} onChange={(rating) => update('rating', rating)} size={36} />
        {errors?.rating ? (
          <Text variant="caption" color="error" accessibilityRole="alert">
            {errors.rating}
          </Text>
        ) : null}
      </View>

      <Input
        label="Commentaire (facultatif)"
        value={draft.comment}
        onChangeText={(text) => update('comment', text)}
        multiline
        numberOfLines={4}
        textAlignVertical="top"
        error={errors?.comment ?? null}
      />

      <View style={{ gap: spacing.sm }}>
        <Text variant="label">Photo (facultative)</Text>
        <PhotoPicker value={draft.photo} onChange={(uri) => update('photo', uri)} />
      </View>

      <Button title="Enregistrer l'entrée" loading={saving} onPress={() => void handleSubmit()} />
      {submitted && validation.input === null ? (
        <Text variant="caption" style={{ color: colors.error }}>
          Corrigez les champs en rouge pour continuer.
        </Text>
      ) : null}

      <RecipePickerModal
        visible={pickerOpen}
        recipes={recipes}
        onClose={() => setPickerOpen(false)}
        onSelect={(recipe) => {
          setDraft((previous) => ({ ...previous, recipeId: recipe.id, recipeTitle: recipe.title }));
          setPickerOpen(false);
        }}
      />
    </View>
  );
}
