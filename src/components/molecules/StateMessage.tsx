import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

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

/** Affichage commun des trois états obligatoires : chargement, liste vide, erreur avec « Réessayer ». */
export default function StateMessage({ kind, title, message, onRetry }: Props) {
  return (
    <View style={styles.container} accessibilityRole={kind === 'error' ? 'alert' : undefined}>
      {kind === 'loading' ? <ActivityIndicator size="large" /> : null}
      <Text style={[styles.title, kind === 'error' && styles.errorTitle]}>{title ?? DEFAULT_TITLES[kind]}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {kind === 'error' && onRetry ? (
        <Pressable style={styles.button} onPress={onRetry}>
          <Text style={styles.buttonText}>Réessayer</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10 },
  title: { fontSize: 17, fontWeight: '700', textAlign: 'center' },
  errorTitle: { color: '#c62828' },
  message: { color: '#666', textAlign: 'center' },
  button: { backgroundColor: '#e65100', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 8, marginTop: 4 },
  buttonText: { color: '#fff', fontWeight: '600' },
});
