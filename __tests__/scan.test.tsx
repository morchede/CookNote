jest.mock('@/store/storage', () => {
  const { createJSONStorage } = require('zustand/middleware');
  const memory = new Map<string, string>();
  const mmkvStorage = {
    getItem: (name: string) => memory.get(name) ?? null,
    setItem: (name: string, value: string) => {
      memory.set(name, value);
    },
    removeItem: (name: string) => {
      memory.delete(name);
    },
  };
  return { mmkvStorage, storage: createJSONStorage(() => mmkvStorage) };
});
jest.mock('@/utils/passwordHash', () => ({ generateSalt: () => 'sel', hashPassword: (p: string, s: string) => s + p }));
jest.mock('@/utils/delay', () => ({ delay: async () => undefined, randomDelay: async () => undefined }));
jest.mock('@dr.pogodin/react-native-fs', () => ({
  DocumentDirectoryPath: '/documents',
  copyFile: jest.fn(),
  exists: jest.fn(),
  mkdir: jest.fn(),
  unlink: jest.fn(),
}));
jest.mock('react-native-image-picker', () => ({ launchImageLibrary: jest.fn() }));
jest.mock('react-native-vision-camera', () => {
  const { View } = require('react-native');
  const permission = { hasPermission: true, canRequestPermission: true, requestPermission: jest.fn() };
  return {
    Camera: () => <View testID="camera" />,
    usePhotoOutput: () => ({}),
    useCameraPermission: () => permission,
    __permission: permission,
  };
});
jest.mock('react-native-vision-camera-barcode-scanner', () => {
  const scanner: { options: { onBarcodeScanned: (barcodes: { rawValue?: string }[]) => void } | null } = { options: null };
  return {
    useBarcodeScannerOutput: (options: NonNullable<typeof scanner.options>) => {
      scanner.options = options;
      return {};
    },
    __scanner: scanner,
  };
});

import type { ReactElement } from 'react';
import { Linking } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import StateMessage from '@/components/molecules/StateMessage';
import { recipeRepository } from '@/repositories/recipeRepository';
import NewEntryScreen from '@/screens/NewEntryScreen';
import ScanScreen from '@/screens/ScanScreen';
import { useAuthStore } from '@/store/useAuthStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { ThemeProvider } from '@/theme/ThemeContext';
import type { Recipe } from '@/types';
import recipesJson from '../assets/data/recipes.json';

const recipes = recipesJson as unknown as Recipe[];
const scanner = (jest.requireMock('react-native-vision-camera-barcode-scanner') as {
  __scanner: { options: { onBarcodeScanned: (barcodes: { rawValue?: string }[]) => void } | null };
}).__scanner;
const permission = (jest.requireMock('react-native-vision-camera') as {
  __permission: { hasPermission: boolean; canRequestPermission: boolean; requestPermission: jest.Mock };
}).__permission;

const metrics = { frame: { x: 0, y: 0, width: 360, height: 640 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };
const mounted: ReactTestRenderer[] = [];

const wrap = (element: ReactElement) => (
  <SafeAreaProvider initialMetrics={metrics}>
    <ThemeProvider>{element}</ThemeProvider>
  </SafeAreaProvider>
);

function render(element: ReactElement): ReactTestRenderer {
  let tree!: ReactTestRenderer;
  act(() => {
    tree = create(wrap(element));
  });
  mounted.push(tree);
  return tree;
}

const text = (tree: ReactTestRenderer): string => {
  const collect = (node: unknown): string[] => {
    if (typeof node === 'string') return [node];
    if (node && typeof node === 'object' && 'children' in node && Array.isArray((node as { children: unknown[] }).children)) {
      return (node as { children: unknown[] }).children.flatMap(collect);
    }
    return [];
  };
  const root = tree.toJSON();
  return (Array.isArray(root) ? root : [root]).flatMap(collect).join(' ');
};

/** Simule la caméra qui détecte un QR code. */
const scan = async (value: string | undefined) =>
  act(async () => {
    scanner.options?.onBarcodeScanned([{ rawValue: value }]);
  });

const press = (tree: ReactTestRenderer, label: string) =>
  act(() => {
    tree.root.findByProps({ accessibilityLabel: label }).props.onPress();
  });

const cameraShown = (tree: ReactTestRenderer) => tree.root.findAllByProps({ testID: 'camera' }).length > 0;

beforeEach(() => {
  permission.hasPermission = true;
  permission.canRequestPermission = true;
  permission.requestPermission.mockClear();
  act(() => {
    useAuthStore.setState({ currentUserId: 'A' });
    useRecipesStore.setState({ catalog: recipes, status: 'success', customRecipes: {} });
  });
});

afterEach(() => {
  while (mounted.length > 0) {
    const tree = mounted.pop();
    if (tree) {
      act(() => {
        tree.unmount();
      });
    }
  }
  jest.restoreAllMocks();
});

describe('scan de QR code', () => {
  it('cooknote://recipe/r-001 sélectionne la bonne recette', async () => {
    const onRecipeScanned = jest.fn();
    const tree = render(<ScanScreen onRecipeScanned={onRecipeScanned} />);
    expect(cameraShown(tree)).toBe(true);

    await scan('cooknote://recipe/r-001');
    expect(onRecipeScanned).toHaveBeenCalledTimes(1);
    expect(onRecipeScanned).toHaveBeenCalledWith('r-001');
  });

  it('le même QR code détecté plusieurs fois n’est traité qu’une seule fois (verrou)', async () => {
    const onRecipeScanned = jest.fn();
    render(<ScanScreen onRecipeScanned={onRecipeScanned} />);

    await act(async () => {
      for (let i = 0; i < 5; i += 1) scanner.options?.onBarcodeScanned([{ rawValue: 'cooknote://recipe/r-001' }]);
    });
    await scan('cooknote://recipe/r-001');
    expect(onRecipeScanned).toHaveBeenCalledTimes(1);
  });

  it('identifiant inconnu : message clair avec l’identifiant, sans planter, et on peut rescanner', async () => {
    const onRecipeScanned = jest.fn();
    const tree = render(<ScanScreen onRecipeScanned={onRecipeScanned} />);

    await scan('cooknote://recipe/zzz-inconnu');
    expect(text(tree)).toContain('Recette introuvable');
    expect(text(tree)).toContain('zzz-inconnu');
    expect(onRecipeScanned).not.toHaveBeenCalled();
    expect(cameraShown(tree)).toBe(false);

    press(tree, 'Scanner à nouveau');
    expect(cameraShown(tree)).toBe(true);
    await scan('cooknote://recipe/r-005');
    expect(onRecipeScanned).toHaveBeenCalledWith('r-005');
  });

  it('QR code d’un autre format : message dédié, puis rescan possible', async () => {
    const onRecipeScanned = jest.fn();
    const tree = render(<ScanScreen onRecipeScanned={onRecipeScanned} />);

    await scan('https://www.example.com/recette/r-001');
    expect(text(tree)).toContain('QR code non reconnu');
    expect(onRecipeScanned).not.toHaveBeenCalled();

    press(tree, 'Scanner à nouveau');
    await scan('cooknote://recipe/r-001');
    expect(onRecipeScanned).toHaveBeenCalledWith('r-001');
  });

  it('ignore une détection sans valeur lisible', async () => {
    const onRecipeScanned = jest.fn();
    const tree = render(<ScanScreen onRecipeScanned={onRecipeScanned} />);
    await scan(undefined);
    expect(cameraShown(tree)).toBe(true);
    await scan('cooknote://recipe/r-001');
    expect(onRecipeScanned).toHaveBeenCalledWith('r-001');
  });

  it('retrouve une recette créée par l’utilisateur, mais pas celle d’un autre compte', async () => {
    let customId = '';
    act(() => {
      customId = useRecipesStore.getState().addCustomRecipe('A', {
        title: 'Ma recette',
        category: 'plat',
        difficulty: 'facile',
        durationMin: 10,
        servings: 2,
        image: '',
        ingredients: [{ name: 'Sel', quantity: 1, unit: 'pincée' }],
        steps: ['Saler'],
      });
    });

    const mine = jest.fn();
    render(<ScanScreen onRecipeScanned={mine} />);
    await scan(`cooknote://recipe/${customId}`);
    expect(mine).toHaveBeenCalledWith(customId);

    act(() => {
      useAuthStore.setState({ currentUserId: 'B' });
    });
    const other = jest.fn();
    const tree = render(<ScanScreen onRecipeScanned={other} />);
    await scan(`cooknote://recipe/${customId}`);
    expect(other).not.toHaveBeenCalled();
    expect(text(tree)).toContain('Recette introuvable');
  });

  it('erreur imprévue : message et bouton Réessayer', async () => {
    jest.spyOn(recipeRepository, 'getById').mockRejectedValueOnce(new Error('Panne simulée'));
    const onRecipeScanned = jest.fn();
    const tree = render(<ScanScreen onRecipeScanned={onRecipeScanned} />);

    await scan('cooknote://recipe/r-001');
    expect(tree.root.findByType(StateMessage).props).toMatchObject({ kind: 'error', message: 'Panne simulée' });

    press(tree, 'Réessayer');
    await scan('cooknote://recipe/r-001');
    expect(onRecipeScanned).toHaveBeenCalledWith('r-001');
  });
});

describe('permission caméra', () => {
  it('permission refusée définitivement : message explicite et lien vers les réglages', () => {
    permission.hasPermission = false;
    permission.canRequestPermission = false;
    const openSettings = jest.spyOn(Linking, 'openSettings').mockResolvedValue(undefined);
    const tree = render(<ScanScreen onRecipeScanned={jest.fn()} />);

    expect(cameraShown(tree)).toBe(false);
    expect(text(tree)).toContain('Accès à la caméra requis');
    expect(text(tree)).toContain('refusé');
    press(tree, 'Ouvrir les réglages');
    expect(openSettings).toHaveBeenCalledTimes(1);
  });

  it('permission pas encore demandée : la demande est lancée et un bouton permet de la refaire', () => {
    permission.hasPermission = false;
    permission.canRequestPermission = true;
    const tree = render(<ScanScreen onRecipeScanned={jest.fn()} />);

    expect(permission.requestPermission).toHaveBeenCalledTimes(1); // demande automatique à l'ouverture
    expect(cameraShown(tree)).toBe(false);
    press(tree, 'Autoriser la caméra');
    expect(permission.requestPermission).toHaveBeenCalledTimes(2);
  });
});

describe('retour vers « Nouvelle entrée »', () => {
  it('la recette scannée se sélectionne même si l’écran est déjà ouvert (paramètre mis à jour)', () => {
    const tree = render(<NewEntryScreen onDone={jest.fn()} />);
    expect(text(tree)).toContain('Choisir une recette');
    expect(text(tree)).not.toContain('Chili con carne');

    act(() => {
      tree.update(wrap(<NewEntryScreen recipeId="r-005" onDone={jest.fn()} />));
    });
    expect(text(tree)).toContain('Chili con carne');
  });
});
