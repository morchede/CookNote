import { useState } from 'react';
import { Alert, Image, Modal, Pressable, View } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { Text } from '@/components/atoms';
import CameraCaptureScreen from '@/screens/CameraCaptureScreen';
import { useTheme } from '@/theme/ThemeContext';
import { resolveImageUri } from '@/utils/photoStorage';

type Props = {
  /** Nom de fichier d'une photo stockée, URI temporaire fraîchement choisie, ou chaîne vide. */
  value: string;
  /** Reçoit l'URI temporaire choisie (caméra ou galerie) ou '' si on retire la photo. */
  onChange: (uri: string) => void;
};

export default function PhotoPicker({ value, onChange }: Props) {
  const { theme } = useTheme();
  const { colors, radius, spacing } = theme;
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

  const actionStyle = (primary: boolean) => ({
    minHeight: 44,
    justifyContent: 'center' as const,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: primary ? colors.primary : colors.border,
    backgroundColor: primary ? colors.primary : colors.surface,
  });

  return (
    <View style={{ gap: spacing.sm }}>
      {previewUri !== null ? (
        <Image source={{ uri: previewUri }} style={{ height: 160, borderRadius: radius.lg, width: '100%' }} resizeMode="cover" />
      ) : (
        <View
          style={{
            height: 160,
            width: '100%',
            borderRadius: radius.lg,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <Text color="textMuted">Aucune photo</Text>
        </View>
      )}
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Ouvrir la caméra" style={actionStyle(true)} onPress={() => setCameraOpen(true)}>
          <Text variant="label" style={{ color: colors.onPrimary }}>
            Caméra
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Choisir dans la galerie"
          style={actionStyle(true)}
          onPress={() => void pickFromGallery()}
        >
          <Text variant="label" style={{ color: colors.onPrimary }}>
            Galerie
          </Text>
        </Pressable>
        {previewUri !== null ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Retirer la photo" style={actionStyle(false)} onPress={() => onChange('')}>
            <Text variant="label">Retirer</Text>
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
