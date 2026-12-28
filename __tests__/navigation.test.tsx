// Stockage MMKV remplacé par une mémoire ; hash natif remplacé par le SHA-256 de Node.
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
jest.mock('@/utils/passwordHash', () => {
  const { createHash } = require('crypto');
  return {
    generateSalt: () => 'sel',
    hashPassword: (password: string, salt: string) => createHash('sha256').update(salt + password).digest('hex'),
  };
});
jest.mock('@/hooks/useCatalogBootstrap', () => ({ useCatalogBootstrap: () => undefined }));
// Modules natifs inutiles pour ce test : remplacés par des coquilles vides.
jest.mock('@dr.pogodin/react-native-fs', () => ({
  DocumentDirectoryPath: '/documents',
  copyFile: jest.fn(),
  exists: jest.fn(),
  mkdir: jest.fn(),
  unlink: jest.fn(),
}));
jest.mock('react-native-vision-camera', () => ({
  Camera: () => null,
  usePhotoOutput: () => ({}),
  useCameraPermission: () => ({ hasPermission: false, canRequestPermission: true, requestPermission: jest.fn() }),
}));
jest.mock('react-native-image-picker', () => ({ launchImageLibrary: jest.fn() }));
jest.mock('react-native-vision-camera-barcode-scanner', () => ({ useBarcodeScannerOutput: () => ({}) }));

import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigation from '@/navigation/AppNavigation';
import { useAuthStore } from '@/store/useAuthStore';
import { ThemeProvider } from '@/theme/ThemeContext';

const metrics = { frame: { x: 0, y: 0, width: 360, height: 640 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };

const mounted: ReactTestRenderer[] = [];

// Les arbres restent abonnés au store : on les démonte après chaque test pour éviter les mises à jour hors act().
afterEach(() => {
  while (mounted.length > 0) {
    const tree = mounted.pop();
    if (tree) {
      act(() => {
        tree.unmount();
      });
    }
  }
  act(() => {
    useAuthStore.setState({ currentUserId: null, users: [] });
  });
});

function renderApp(): ReactTestRenderer {
  let tree!: ReactTestRenderer;
  act(() => {
    tree = create(
      <SafeAreaProvider initialMetrics={metrics}>
        <ThemeProvider>
          <AppNavigation />
        </ThemeProvider>
      </SafeAreaProvider>,
    );
  });
  mounted.push(tree);
  return tree;
}

const text = (tree: ReactTestRenderer) => JSON.stringify(tree.toJSON());

describe('flux public / privé', () => {
  it('sans session : écran de connexion, pas d’onglets', () => {
    act(() => {
      useAuthStore.setState({ currentUserId: null });
    });
    const tree = renderApp();
    expect(text(tree)).toContain('Connexion');
    expect(text(tree)).not.toContain('Mes recettes');
  });

  it('avec une session : les 4 onglets sont affichés', () => {
    act(() => {
      useAuthStore.setState({ currentUserId: 'u-1', users: [{ id: 'u-1', name: 'Ali', email: 'a@b.c', passwordHash: 'x', salt: 's' }] });
    });
    const tree = renderApp();
    const rendered = text(tree);
    for (const label of ['Découvrir', 'Mes recettes', 'Courses', 'Carnet']) {
      expect(rendered).toContain(label);
    }
    expect(rendered).not.toContain('Se connecter');
  });

  it('la déconnexion ramène automatiquement à l’écran de connexion', () => {
    act(() => {
      useAuthStore.setState({ currentUserId: 'u-1' });
    });
    const tree = renderApp();
    expect(text(tree)).toContain('Courses');
    act(() => {
      useAuthStore.getState().logout();
    });
    expect(text(tree)).toContain('Connexion');
    expect(text(tree)).not.toContain('Courses');
  });
});
