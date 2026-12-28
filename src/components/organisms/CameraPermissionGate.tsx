import { useEffect, type ReactNode } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useCameraPermission } from 'react-native-vision-camera';

type Props = {
  children: ReactNode;
};

/**
 * Affiche ses enfants seulement si la permission caméra est accordée.
 * Refus définitif : message explicite + lien vers les réglages de l'application.
 */
export default function CameraPermissionGate({ children }: Props) {
  const { hasPermission, canRequestPermission, requestPermission } = useCameraPermission();

  // Première ouverture : on demande tout de suite la permission.
  useEffect(() => {
    if (!hasPermission && canRequestPermission) void requestPermission();
  }, [hasPermission, canRequestPermission, requestPermission]);

  if (hasPermission) return <>{children}</>;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Accès à la caméra requis</Text>
      {canRequestPermission ? (
        <>
          <Text style={styles.text}>CookNote a besoin de la caméra pour photographier vos plats.</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Autoriser la caméra"
            style={styles.button}
            onPress={() => void requestPermission()}
          >
            <Text style={styles.buttonText}>Autoriser la caméra</Text>
          </Pressable>
        </>
      ) : (
        <>
          <Text style={styles.text}>
            L'accès à la caméra a été refusé. Autorisez-le dans les réglages de l'application pour prendre des photos.
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ouvrir les réglages"
            style={styles.button}
            onPress={() => void Linking.openSettings()}
          >
            <Text style={styles.buttonText}>Ouvrir les réglages</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12, backgroundColor: '#fff' },
  title: { fontSize: 20, fontWeight: '700', textAlign: 'center' },
  text: { color: '#555', textAlign: 'center' },
  button: { backgroundColor: '#e65100', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 8 },
  buttonText: { color: '#fff', fontWeight: '600' },
});
