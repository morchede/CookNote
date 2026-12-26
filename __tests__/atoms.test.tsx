// Le stockage MMKV est remplacé par une mémoire.
jest.mock('@/store/storage', () => {
  const memory = new Map<string, string>();
  return {
    mmkvStorage: {
      getItem: (name: string) => memory.get(name) ?? null,
      setItem: (name: string, value: string) => {
        memory.set(name, value);
      },
      removeItem: (name: string) => {
        memory.delete(name);
      },
    },
    __memory: memory,
  };
});

import { ActivityIndicator, TextInput } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Badge, Button, Input, Text } from '@/components/atoms';
import { darkColors, lightColors } from '@/theme/colors';
import { ThemeProvider, useTheme } from '@/theme/ThemeContext';

const memory = (jest.requireMock('@/store/storage') as { __memory: Map<string, string> }).__memory;

function render(element: React.ReactElement): ReactTestRenderer {
  let tree!: ReactTestRenderer;
  act(() => {
    tree = create(<ThemeProvider>{element}</ThemeProvider>);
  });
  return tree;
}

beforeEach(() => memory.clear());

describe('atomes', () => {
  it('Text utilise la couleur du thème clair puis sombre', () => {
    memory.set('cooknote-theme', 'light');
    const light = render(<Text>Bonjour</Text>);
    expect(JSON.stringify(light.toJSON())).toContain(lightColors.text);

    memory.set('cooknote-theme', 'dark');
    const dark = render(<Text>Bonjour</Text>);
    expect(JSON.stringify(dark.toJSON())).toContain(darkColors.text);
  });

  it('Button déclenche onPress, et reste inactif pendant le chargement', () => {
    const onPress = jest.fn();
    const tree = render(<Button title="Valider" onPress={onPress} />);
    act(() => tree.root.findByProps({ accessibilityRole: 'button' }).props.onPress());
    expect(onPress).toHaveBeenCalledTimes(1);

    const loading = render(<Button title="Valider" loading onPress={onPress} />);
    expect(loading.root.findAllByType(ActivityIndicator)).toHaveLength(1);
    expect(loading.root.findByProps({ accessibilityRole: 'button' }).props.disabled).toBe(true);
  });

  it('Input affiche l’erreur et bascule l’affichage du mot de passe', () => {
    const tree = render(<Input label="Mot de passe" password error="Trop court" />);
    expect(JSON.stringify(tree.toJSON())).toContain('Trop court');
    const field = () => tree.root.findByType(TextInput);
    expect(field().props.secureTextEntry).toBe(true);

    act(() => tree.root.findByProps({ accessibilityLabel: 'Afficher le mot de passe' }).props.onPress());
    expect(field().props.secureTextEntry).toBe(false);
  });

  it('Badge affiche son libellé', () => {
    const tree = render(<Badge label="Facile" tone="success" />);
    expect(JSON.stringify(tree.toJSON())).toContain('Facile');
  });
});

describe('ThemeProvider', () => {
  function Probe() {
    const { mode, toggleMode } = useTheme();
    return <Button title={`mode:${mode}`} onPress={toggleMode} />;
  }

  it('persiste le mode choisi et le relit au prochain démarrage', () => {
    const first = render(<Probe />);
    expect(first.root.findByProps({ accessibilityRole: 'button' }).props.accessibilityLabel).toBe('mode:light');

    act(() => first.root.findByProps({ accessibilityRole: 'button' }).props.onPress());
    expect(first.root.findByProps({ accessibilityRole: 'button' }).props.accessibilityLabel).toBe('mode:dark');
    expect(memory.get('cooknote-theme')).toBe('dark');

    // « redémarrage » : un nouvel arbre relit la valeur enregistrée
    const second = render(<Probe />);
    expect(second.root.findByProps({ accessibilityRole: 'button' }).props.accessibilityLabel).toBe('mode:dark');
  });

  it('useTheme hors ThemeProvider lève une erreur explicite', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => act(() => void create(<Probe />))).toThrow('ThemeProvider');
    spy.mockRestore();
  });
});
