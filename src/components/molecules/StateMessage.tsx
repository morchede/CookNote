import { ActivityIndicator, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Button, Text } from '@/components/atoms';
import { useTheme } from '@/theme/ThemeContext';

type Props = {
  /** loading : chargement en cours · empty : rien à afficher · error : échec (avec Réessayer si onRetry). */
  kind: 'loading' | 'empty' | 'error';
  title?: string;
  message?: string;
  onRetry?: () => void;
};

const DEFAULT_TITLES: Record<Props['kind'], string> = {
  loading: 'Chargement…',
  empty: 'Rien à afficher',
  error: 'Une erreur est survenue',
};

const ICONS = {
  empty: 'file-tray-outline',
  error: 'alert-circle-outline',
} as const;

/** Affichage commun des trois états obligatoires : chargement, liste vide, erreur avec « Réessayer ». */
export default function StateMessage({ kind, title, message, onRetry }: Props) {
  const { theme } = useTheme();
  const { colors, spacing } = theme;

  return (
    <View
      accessibilityRole={kind === 'error' ? 'alert' : undefined}
      style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg, gap: spacing.sm }}
    >
      {kind === 'loading' ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <Ionicons name={ICONS[kind]} size={48} color={kind === 'error' ? colors.error : colors.textMuted} />
      )}
      <Text variant="subtitle" color={kind === 'error' ? 'error' : 'text'} style={{ textAlign: 'center' }}>
        {title ?? DEFAULT_TITLES[kind]}
      </Text>
      {message ? (
        <Text color="textMuted" style={{ textAlign: 'center' }}>
          {message}
        </Text>
      ) : null}
      {kind === 'error' && onRetry ? <Button title="Réessayer" onPress={onRetry} style={{ marginTop: spacing.sm }} /> : null}
    </View>
  );
}
