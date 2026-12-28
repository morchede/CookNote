import { useEffect, type ReactNode } from 'react';
import { Linking, View } from 'react-native';
import { useCameraPermission } from 'react-native-vision-camera';
import { Button, Text } from '@/components/atoms';
import { useTheme } from '@/theme/ThemeContext';

type Props = {
  children: ReactNode;
};

/**
 * Affiche ses enfants seulement si la permission caméra est accordée.
 * Refus définitif : message explicite + lien vers les réglages de l'application.
 */
export default function CameraPermissionGate({ children }: Props) {
  const { theme } = useTheme();
  const { hasPermission, canRequestPermission, requestPermission } = useCameraPermission();

  // Première ouverture : on demande tout de suite la permission.
  useEffect(() => {
    if (!hasPermission && canRequestPermission) void requestPermission();
  }, [hasPermission, canRequestPermission, requestPermission]);

  if (hasPermission) return <>{children}</>;

  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: theme.spacing.lg,
        gap: theme.spacing.md,
        backgroundColor: theme.colors.background,
      }}
    >
      <Text variant="subtitle" style={{ textAlign: 'center' }}>
        Accès à la caméra requis
      </Text>
      {canRequestPermission ? (
        <>
          <Text color="textMuted" style={{ textAlign: 'center' }}>
            CookNote a besoin de la caméra pour photographier vos plats et scanner les QR codes des recettes.
          </Text>
          <Button title="Autoriser la caméra" onPress={() => void requestPermission()} />
        </>
      ) : (
        <>
          <Text color="textMuted" style={{ textAlign: 'center' }}>
            L'accès à la caméra a été refusé. Autorisez-le dans les réglages de l'application pour continuer.
          </Text>
          <Button title="Ouvrir les réglages" onPress={() => void Linking.openSettings()} />
        </>
      )}
    </View>
  );
}
