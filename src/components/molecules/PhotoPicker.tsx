import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';

type Props = {
  /** URI (ou nom de fichier) de la photo choisie ; chaîne vide = aucune. */
  value: string;
  onChange: (uri: string) => void;
};

export default function PhotoPicker({ value, onChange }: Props) {
  const pickFromGallery = async () => {
    const response = await launchImageLibrary({ mediaType: 'photo', selectionLimit: 1, quality: 0.8 });
    if (response.didCancel) return;
    if (response.errorCode) {
      Alert.alert('Photo', response.errorMessage ?? "Impossible d'ouvrir la galerie.");
      return;
    }
    const uri = response.assets?.[0]?.uri;
    if (uri) onChange(uri);
  };

  return (
    <View style={styles.container}>
      {value.length > 0 ? (
        <Image source={{ uri: value }} style={styles.preview} resizeMode="cover" />
      ) : (
        <View style={[styles.preview, styles.empty]}>
          <Text style={styles.emptyText}>Aucune photo</Text>
        </View>
      )}
      <View style={styles.actions}>
        <Pressable style={styles.button} onPress={() => void pickFromGallery()}>
          <Text style={styles.buttonText}>Galerie</Text>
        </Pressable>
        {/* TODO(J7) : bouton « Caméra » (VisionCamera) à ajouter ici. */}
        {value.length > 0 ? (
          <Pressable style={[styles.button, styles.secondary]} onPress={() => onChange('')}>
            <Text style={styles.secondaryText}>Retirer</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  preview: { height: 160, borderRadius: 12, width: '100%' },
  empty: { backgroundColor: '#eee', alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: '#777' },
  actions: { flexDirection: 'row', gap: 8 },
  button: { backgroundColor: '#e65100', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8 },
  buttonText: { color: '#fff', fontWeight: '600' },
  secondary: { backgroundColor: '#eee' },
  secondaryText: { color: '#333', fontWeight: '600' },
});
