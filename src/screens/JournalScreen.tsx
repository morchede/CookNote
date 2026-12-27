import { useMemo } from 'react';
import { FlatList, View } from 'react-native';
import { Button, Text } from '@/components/atoms';
import JournalEntryCard from '@/components/molecules/JournalEntryCard';
import StateMessage from '@/components/molecules/StateMessage';
import { useCurrentUserId } from '@/hooks/useCurrentUserId';
import { selectAverageRating, selectEntryCount, selectJournalEntries, sortEntries, useJournalStore } from '@/store/useJournalStore';
import { useTheme } from '@/theme/ThemeContext';
import { formatQuantity } from '@/utils/scaleQuantity';

type Props = {
  onOpenEntry: (entryId: string) => void;
  onNewEntry: () => void;
};

export default function JournalScreen({ onOpenEntry, onNewEntry }: Props) {
  const { theme } = useTheme();
  const { spacing } = theme;
  const userId = useCurrentUserId();

  const entries = useJournalStore(selectJournalEntries(userId));
  const count = useJournalStore(selectEntryCount(userId));
  const average = useJournalStore(selectAverageRating(userId));

  const sorted = useMemo(() => sortEntries(entries), [entries]);

  return (
    <View style={{ flex: 1, padding: spacing.md, gap: spacing.md }}>
      <Button title="+ Nouvelle entrée" onPress={onNewEntry} />

      {count > 0 && average !== null ? (
        <Text color="textMuted">
          {`Note moyenne : ${formatQuantity(average)} / 5 · ${count} ${count > 1 ? 'plats réalisés' : 'plat réalisé'}`}
        </Text>
      ) : null}

      <FlatList
        data={sorted}
        keyExtractor={(entry) => entry.id}
        contentContainerStyle={sorted.length === 0 ? { flexGrow: 1 } : { gap: spacing.md }}
        ListEmptyComponent={
          <StateMessage
            kind="empty"
            title="Votre carnet est vide"
            message="Notez les plats que vous avez cuisinés : photo, note et commentaire."
          />
        }
        renderItem={({ item }) => <JournalEntryCard entry={item} onPress={onOpenEntry} />}
      />
    </View>
  );
}
