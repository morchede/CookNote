import { Alert, Image, ScrollView, View } from 'react-native';
import { Button, Text } from '@/components/atoms';
import RatingStars from '@/components/molecules/RatingStars';
import StateMessage from '@/components/molecules/StateMessage';
import { useCurrentUserId } from '@/hooks/useCurrentUserId';
import { selectJournalEntry, useJournalStore } from '@/store/useJournalStore';
import { useTheme } from '@/theme/ThemeContext';
import { formatDateFr } from '@/utils/dates';
import { deletePhoto, resolveImageUri } from '@/utils/photoStorage';

type Props = {
  entryId: string;
  /** Appelé après la suppression de l'entrée. */
  onDeleted: () => void;
};

export default function EntryDetailScreen({ entryId, onDeleted }: Props) {
  const { theme } = useTheme();
  const { colors, radius, spacing } = theme;
  const userId = useCurrentUserId();
  const entry = useJournalStore(selectJournalEntry(userId, entryId));
  const deleteEntry = useJournalStore((s) => s.deleteEntry);

  if (userId === null || !entry) {
    return <StateMessage kind="empty" title="Entrée introuvable" message="Cette entrée n'existe plus dans votre carnet." />;
  }

  const photoUri = resolveImageUri(entry.photo ?? '');

  const confirmDelete = () =>
    Alert.alert('Supprimer l\'entrée', `Supprimer « ${entry.recipeTitle} » de votre carnet ?`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          deleteEntry(userId, entry.id);
          if (entry.photo) void deletePhoto(entry.photo);
          onDeleted();
        },
      },
    ]);

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: spacing.md }}>
      {photoUri !== null ? (
        <Image source={{ uri: photoUri }} style={{ height: 220, borderRadius: radius.lg }} resizeMode="cover" />
      ) : (
        <View
          style={{
            height: 140,
            borderRadius: radius.lg,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.surface,
          }}
        >
          <Text color="textMuted">Pas de photo</Text>
        </View>
      )}

      <Text variant="title">{entry.recipeTitle}</Text>
      <Text color="textMuted">{formatDateFr(entry.date)}</Text>
      <RatingStars value={entry.rating} size={28} />
      {entry.comment.length > 0 ? <Text>{entry.comment}</Text> : <Text color="textMuted">Aucun commentaire.</Text>}

      <Button title="Supprimer l'entrée" variant="secondary" onPress={confirmDelete} style={{ marginTop: spacing.md }} />
    </ScrollView>
  );
}
