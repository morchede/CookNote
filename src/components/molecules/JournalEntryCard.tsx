import { Image, Pressable, View } from 'react-native';
import { Text } from '@/components/atoms';
import RatingStars from '@/components/molecules/RatingStars';
import { useTheme } from '@/theme/ThemeContext';
import type { JournalEntry } from '@/types';
import { formatDateFr } from '@/utils/dates';
import { resolveImageUri } from '@/utils/photoStorage';

type Props = {
  entry: JournalEntry;
  onPress: (entryId: string) => void;
};

export default function JournalEntryCard({ entry, onPress }: Props) {
  const { theme } = useTheme();
  const { colors, radius, spacing } = theme;
  const photoUri = resolveImageUri(entry.photo ?? '');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${entry.recipeTitle}, ${formatDateFr(entry.date)}, note ${entry.rating} sur 5`}
      onPress={() => onPress(entry.id)}
      style={({ pressed }) => ({
        flexDirection: 'row',
        gap: spacing.md,
        padding: spacing.sm,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      {photoUri !== null ? (
        <Image source={{ uri: photoUri }} style={{ width: 72, height: 72, borderRadius: radius.md }} resizeMode="cover" />
      ) : (
        <View
          style={{
            width: 72,
            height: 72,
            borderRadius: radius.md,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.background,
          }}
        >
          <Text variant="title" color="primary">
            {entry.recipeTitle.charAt(0)}
          </Text>
        </View>
      )}
      <View style={{ flex: 1, gap: spacing.xs, justifyContent: 'center' }}>
        <Text variant="subtitle" numberOfLines={2}>
          {entry.recipeTitle}
        </Text>
        <RatingStars value={entry.rating} size={16} />
        <Text variant="caption" color="textMuted">
          {formatDateFr(entry.date)}
        </Text>
      </View>
    </Pressable>
  );
}
