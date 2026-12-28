import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Camera } from 'react-native-vision-camera';
import { type Barcode, useBarcodeScannerOutput } from 'react-native-vision-camera-barcode-scanner';
import { Button, Text } from '@/components/atoms';
import StateMessage from '@/components/molecules/StateMessage';
import CameraPermissionGate from '@/components/organisms/CameraPermissionGate';
import { useCurrentUserId } from '@/hooks/useCurrentUserId';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme/ThemeContext';
import { parseRecipeQr } from '@/utils/parseRecipeQr';

type Props = {
  /** Appelé une seule fois avec l'identifiant d'une recette qui existe. */
  onRecipeScanned: (recipeId: string) => void;
};

type ScanState =
  | { kind: 'scanning' }
  | { kind: 'checking' }
  | { kind: 'invalid' }
  | { kind: 'not-found'; recipeId: string }
  | { kind: 'error'; message: string };

// Défini hors du composant : le scanner natif est recréé si cette liste change d'identité.
const QR_ONLY: ['qr-code'] = ['qr-code'];

export default function ScanScreen({ onRecipeScanned }: Props) {
  return (
    <CameraPermissionGate>
      <Scanner onRecipeScanned={onRecipeScanned} />
    </CameraPermissionGate>
  );
}

function Scanner({ onRecipeScanned }: Props) {
  const { theme } = useTheme();
  const userId = useCurrentUserId();
  const lookupRecipe = useRecipesStore((s) => s.lookupRecipe);
  const [state, setState] = useState<ScanState>({ kind: 'scanning' });

  // Verrou : la caméra détecte le même QR code plusieurs fois par seconde, on ne traite qu'un scan à la fois.
  // Un ref (et non un état) : la valeur doit être à jour immédiatement, avant le prochain rendu.
  const locked = useRef(false);

  const handleBarcodes = useCallback(
    (barcodes: Barcode[]) => {
      if (locked.current) return;
      const value = barcodes.find((barcode) => barcode.rawValue !== undefined)?.rawValue;
      if (value === undefined) return;
      locked.current = true;

      const recipeId = parseRecipeQr(value);
      if (recipeId === null) {
        setState({ kind: 'invalid' });
        return;
      }

      setState({ kind: 'checking' });
      void lookupRecipe(recipeId, userId).then((result) => {
        if (result.status === 'found') {
          onRecipeScanned(result.recipe.id); // le verrou reste fermé : on quitte l'écran
        } else if (result.status === 'not-found') {
          setState({ kind: 'not-found', recipeId: result.recipeId });
        } else {
          setState({ kind: 'error', message: result.message });
        }
      });
    },
    [lookupRecipe, onRecipeScanned, userId],
  );

  const scannerOutput = useBarcodeScannerOutput({
    barcodeFormats: QR_ONLY,
    onBarcodeScanned: handleBarcodes,
    onError: (error) => {
      locked.current = true;
      setState({ kind: 'error', message: error.message });
    },
  });

  const rescan = () => {
    locked.current = false;
    setState({ kind: 'scanning' });
  };

  if (state.kind === 'checking') {
    return <StateMessage kind="loading" message="Recherche de la recette…" />;
  }
  if (state.kind === 'invalid') {
    return (
      <Result
        title="QR code non reconnu"
        message="Ce QR code n'est pas une recette CookNote (format attendu : cooknote://recipe/…)."
        onRescan={rescan}
      />
    );
  }
  if (state.kind === 'not-found') {
    return (
      <Result
        title="Recette introuvable"
        message={`Aucune recette ne correspond à l'identifiant « ${state.recipeId} ».`}
        onRescan={rescan}
      />
    );
  }
  if (state.kind === 'error') {
    return <Result title="Une erreur est survenue" message={state.message} onRescan={rescan} error />;
  }

  return (
    <View style={styles.container}>
      <Camera style={StyleSheet.absoluteFill} device="back" isActive outputs={[scannerOutput]} />
      <View style={[styles.hint, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator color={theme.colors.primary} />
        <Text variant="label">Visez le QR code d'une recette</Text>
      </View>
    </View>
  );
}

function Result({ title, message, onRescan, error = false }: { title: string; message: string; onRescan: () => void; error?: boolean }) {
  const { theme } = useTheme();
  if (error) {
    return <StateMessage kind="error" title={title} message={message} onRetry={onRescan} />;
  }
  return (
    <View style={{ flex: 1 }}>
      <StateMessage kind="empty" title={title} message={message} />
      <View style={{ padding: theme.spacing.md }}>
        <Button title="Scanner à nouveau" onPress={onRescan} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  hint: {
    position: 'absolute',
    bottom: 32,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 999,
  },
});
