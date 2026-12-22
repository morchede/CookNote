import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Camera, usePhotoOutput } from 'react-native-vision-camera';
import CameraPermissionGate from '@/components/organisms/CameraPermissionGate';

type Props = {
  /** Appelé avec l'URI (file://) de la photo confirmée. Elle est encore temporaire : voir persistPhoto. */
  onCaptured: (uri: string) => void;
  onCancel: () => void;
};

export default function CameraCaptureScreen({ onCaptured, onCancel }: Props) {
  return (
    <CameraPermissionGate>
      <Capture onCaptured={onCaptured} onCancel={onCancel} />
    </CameraPermissionGate>
  );
}

function Capture({ onCaptured, onCancel }: Props) {
  const photoOutput = usePhotoOutput();
  const [capturedUri, setCapturedUri] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const takePhoto = async () => {
    setBusy(true);
    setError(null);
    try {
      const file = await photoOutput.capturePhotoToFile({}, {});
      setCapturedUri(`file://${file.filePath}`);
    } catch {
      setError('Impossible de prendre la photo. Réessayez.');
    } finally {
      setBusy(false);
    }
  };

  // Aperçu + confirmation
  if (capturedUri !== null) {
    return (
      <View style={styles.container}>
        <Image source={{ uri: capturedUri }} style={StyleSheet.absoluteFill} resizeMode="contain" />
        <View style={styles.controls}>
          <Pressable style={[styles.button, styles.secondary]} onPress={() => setCapturedUri(null)}>
            <Text style={styles.secondaryText}>Reprendre</Text>
          </Pressable>
          <Pressable style={styles.button} onPress={() => onCaptured(capturedUri)}>
            <Text style={styles.buttonText}>Utiliser la photo</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera style={StyleSheet.absoluteFill} device="back" isActive outputs={[photoOutput]} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.controls}>
        <Pressable style={[styles.button, styles.secondary]} onPress={onCancel}>
          <Text style={styles.secondaryText}>Annuler</Text>
        </Pressable>
        <Pressable style={[styles.button, busy && styles.disabled]} onPress={() => void takePhoto()} disabled={busy}>
          {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Prendre la photo</Text>}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  controls: {
    position: 'absolute',
    bottom: 32,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  button: { flex: 1, backgroundColor: '#e65100', paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  secondary: { backgroundColor: 'rgba(255,255,255,0.9)' },
  secondaryText: { color: '#333', fontWeight: '700', fontSize: 16 },
  disabled: { opacity: 0.6 },
  error: { position: 'absolute', top: 48, alignSelf: 'center', color: '#fff', backgroundColor: 'rgba(198,40,40,0.9)', padding: 8, borderRadius: 6 },
});
