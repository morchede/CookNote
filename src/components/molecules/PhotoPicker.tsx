import { useState } from 'react';
import { Alert, Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import CameraCaptureScreen from '@/screens/CameraCaptureScreen';
import { resolveImageUri } from '@/utils/photoStorage';

type Props = {
  /** Nom de fichier d'une photo stockée, URI temporaire fraîchement choisie, ou chaîne vide. */
  value: string;
  /** Reçoit l'URI temporaire choisie (caméra ou galerie) ou '' si on retire la photo. */
  onChange: (uri: string) => void;
};

export default function PhotoPicker({ value, onChange }: Props) {
  const [cameraOpen, setCameraOpen] = useState(false);
  const previewUri = resolveImageUri(value);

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
      {previewUri !== null ? (
        <Image source={{ uri: previewUri }} style={styles.preview} resizeMode="cover" />
      ) : (
        <View style={[styles.preview, styles.empty]}>
          <Text style={styles.emptyText}>Aucune photo</Text>
        </View>
      )}
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" accessibilityLabel="Ouvrir la caméra" style={styles.button} onPress={() => setCameraOpen(true)}>
          <Text style={styles.buttonText}>Caméra</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Choisir dans la galerie"
          style={styles.button}
          onPress={() => void pickFromGallery()}
        >
          <Text style={styles.buttonText}>Galerie</Text>
        </Pressable>
        {previewUri !== null ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Retirer la photo"
            style={[styles.button, styles.secondary]}
            onPress={() => onChange('')}
          >
            <Text style={styles.secondaryText}>Retirer</Text>
          </Pressable>
        ) : null}
      </View>

      <Modal visible={cameraOpen} animationType="slide" onRequestClose={() => setCameraOpen(false)}>
        <CameraCaptureScreen
          onCancel={() => setCameraOpen(false)}
          onCaptured={(uri) => {
            setCameraOpen(false);
            onChange(uri);
          }}
        />
      </Modal>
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
