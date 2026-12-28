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
jest.mock('@dr.pogodin/react-native-fs', () => ({
  DocumentDirectoryPath: '/documents',
  copyFile: jest.fn(async () => undefined),
  exists: jest.fn(async () => true),
  mkdir: jest.fn(async () => undefined),
  unlink: jest.fn(async () => undefined),
}));
jest.mock('react-native-image-picker', () => ({ launchImageLibrary: jest.fn() }));
jest.mock('react-native-vision-camera', () => ({
  Camera: () => null,
  usePhotoOutput: () => ({}),
  useCameraPermission: () => ({ hasPermission: false, canRequestPermission: true, requestPermission: jest.fn() }),
}));

import type { ReactElement } from 'react';
import { TextInput } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import LoginScreen from '@/screens/LoginScreen';
import RecipeFormScreen from '@/screens/RecipeFormScreen';
import RegisterScreen from '@/screens/RegisterScreen';
import { useAuthStore } from '@/store/useAuthStore';
import { selectCustomRecipes, useRecipesStore } from '@/store/useRecipesStore';
import { ThemeProvider } from '@/theme/ThemeContext';

const metrics = { frame: { x: 0, y: 0, width: 360, height: 640 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };
const mounted: ReactTestRenderer[] = [];

function render(element: ReactElement): ReactTestRenderer {
  let tree!: ReactTestRenderer;
  act(() => {
    tree = create(
      <SafeAreaProvider initialMetrics={metrics}>
        <ThemeProvider>{element}</ThemeProvider>
      </SafeAreaProvider>,
    );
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

const field = (tree: ReactTestRenderer, label: string) => tree.root.findByProps({ accessibilityLabel: label });
const type = (tree: ReactTestRenderer, label: string, value: string) =>
  act(() => {
    field(tree, label).props.onChangeText(value);
  });
const blur = (tree: ReactTestRenderer, label: string) =>
  act(() => {
    field(tree, label).props.onBlur();
  });
const press = async (tree: ReactTestRenderer, label: string) =>
  act(async () => {
    field(tree, label).props.onPress();
  });

beforeEach(() => {
  act(() => {
    useAuthStore.setState({ users: [], currentUserId: null, status: 'idle', error: null });
    useRecipesStore.setState({ customRecipes: {} });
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
});

describe('inscription', () => {
  it('valide champ par champ à la sortie du champ (onBlur)', () => {
    const tree = render(<RegisterScreen />);
    type(tree, 'Email', 'pas-un-email');
    expect(text(tree)).not.toContain("Le format de l'email est invalide.");
    blur(tree, 'Email');
    expect(text(tree)).toContain("Le format de l'email est invalide.");

    type(tree, 'Mot de passe', '1234567');
    blur(tree, 'Mot de passe');
    expect(text(tree)).toContain('au moins 8 caractères');

    type(tree, 'Mot de passe', 'motdepasse1');
    type(tree, 'Confirmation du mot de passe', 'autre');
    blur(tree, 'Confirmation du mot de passe');
    expect(text(tree)).toContain('ne correspondent pas');
  });

  it('refuse l’envoi d’un formulaire invalide, sans créer de compte', async () => {
    const tree = render(<RegisterScreen />);
    await press(tree, "S'inscrire");
    expect(useAuthStore.getState().users).toHaveLength(0);
    expect(text(tree)).toContain('Le nom est obligatoire.');
  });

  it('crée un compte avec un mot de passe haché, puis refuse le même email', async () => {
    const tree = render(<RegisterScreen />);
    type(tree, 'Nom', 'Alice');
    type(tree, 'Email', 'alice@test.com');
    type(tree, 'Mot de passe', 'motdepasse1');
    type(tree, 'Confirmation du mot de passe', 'motdepasse1');
    await press(tree, "S'inscrire");

    const [user] = useAuthStore.getState().users;
    expect(user?.email).toBe('alice@test.com');
    expect(JSON.stringify(useAuthStore.getState().users)).not.toContain('motdepasse1');
    expect(useAuthStore.getState().currentUserId).toBe(user?.id);

    act(() => {
      useAuthStore.getState().logout();
    });
    const second = render(<RegisterScreen />);
    type(second, 'Nom', 'Autre');
    type(second, 'Email', 'ALICE@test.com');
    type(second, 'Mot de passe', 'motdepasse2');
    type(second, 'Confirmation du mot de passe', 'motdepasse2');
    await press(second, "S'inscrire");
    expect(useAuthStore.getState().users).toHaveLength(1);
    expect(text(second)).toContain('Cet email est déjà utilisé.');
  });
});

describe('connexion', () => {
  it('le bouton reste inactif tant que les champs sont vides, et le mot de passe est masqué puis affichable', () => {
    const tree = render(<LoginScreen />);
    expect(field(tree, 'Se connecter').props.disabled).toBe(true);
    expect(tree.root.findAllByType(TextInput).find((i) => i.props.accessibilityLabel === 'Mot de passe')?.props.secureTextEntry).toBe(true);

    act(() => {
      field(tree, 'Afficher le mot de passe').props.onPress();
    });
    expect(tree.root.findAllByType(TextInput).find((i) => i.props.accessibilityLabel === 'Mot de passe')?.props.secureTextEntry).toBe(false);
  });

  it('même message générique pour un email inconnu et un mauvais mot de passe, puis connexion réussie', async () => {
    await act(async () => {
      await useAuthStore.getState().register('Alice', 'alice@test.com', 'motdepasse1');
      useAuthStore.getState().logout();
    });
    const tree = render(<LoginScreen />);

    type(tree, 'Email', 'inconnu@test.com');
    type(tree, 'Mot de passe', 'motdepasse1');
    await press(tree, 'Se connecter');
    expect(text(tree)).toContain('Identifiants incorrects');

    type(tree, 'Email', 'alice@test.com');
    type(tree, 'Mot de passe', 'mauvais-mot-de-passe');
    await press(tree, 'Se connecter');
    expect(text(tree)).toContain('Identifiants incorrects');

    type(tree, 'Mot de passe', 'motdepasse1');
    await press(tree, 'Se connecter');
    expect(useAuthStore.getState().currentUserId).not.toBeNull();
  });
});

describe('formulaire de recette', () => {
  const fillValid = (tree: ReactTestRenderer) => {
    type(tree, 'Titre', 'Crêpes');
    type(tree, 'Durée (min)', '30');
    type(tree, "Nom de l'ingrédient", 'Farine');
    type(tree, 'Quantité', '250');
    type(tree, 'Étape 1', 'Mélanger');
  };

  beforeEach(() => {
    act(() => {
      useAuthStore.setState({ currentUserId: 'A' });
    });
  });

  it('refuse un formulaire vide avec des messages, sans rien enregistrer', async () => {
    const onDone = jest.fn();
    const tree = render(<RecipeFormScreen onDone={onDone} />);
    await press(tree, 'Créer la recette');
    expect(text(tree)).toContain('Le titre est obligatoire.');
    expect(text(tree)).toContain('Corrigez les champs en rouge');
    expect(onDone).not.toHaveBeenCalled();
    expect(selectCustomRecipes('A')(useRecipesStore.getState())).toHaveLength(0);
  });

  it('un formulaire sans ingrédient est refusé avec un message', async () => {
    const tree = render(<RecipeFormScreen onDone={jest.fn()} />);
    fillValid(tree);
    act(() => {
      field(tree, "Supprimer l'ingrédient").props.onPress();
    });
    await press(tree, 'Créer la recette');
    expect(text(tree)).toContain('Ajoutez au moins un ingrédient.');
  });

  it('listes dynamiques : ajouter et supprimer une ligne', () => {
    const tree = render(<RecipeFormScreen onDone={jest.fn()} />);
    const ingredientRows = () => tree.root.findAllByProps({ accessibilityLabel: "Nom de l'ingrédient" }).filter((n) => n.type === TextInput).length;
    const stepRows = () => tree.root.findAll((n) => n.type === TextInput && /^Étape \d+$/.test(String(n.props.accessibilityLabel))).length;

    expect(ingredientRows()).toBe(1);
    act(() => {
      field(tree, '+ Ajouter un ingrédient').props.onPress();
    });
    expect(ingredientRows()).toBe(2);
    act(() => {
      field(tree, '+ Ajouter une étape').props.onPress();
    });
    expect(stepRows()).toBe(2);
    act(() => {
      tree.root.findAllByProps({ accessibilityLabel: "Supprimer l'étape" })[0]?.props.onPress();
    });
    expect(stepRows()).toBe(1);
  });

  it('enregistre une recette valide et appelle onDone avec son identifiant', async () => {
    const onDone = jest.fn();
    const tree = render(<RecipeFormScreen onDone={onDone} />);
    fillValid(tree);
    await press(tree, 'Créer la recette');

    const [saved] = selectCustomRecipes('A')(useRecipesStore.getState());
    expect(saved).toMatchObject({ title: 'Crêpes', durationMin: 30, servings: 2 });
    expect(saved?.ingredients[0]).toEqual({ name: 'Farine', quantity: 250, unit: '' });
    expect(onDone).toHaveBeenCalledWith(saved?.id);
  });

  it('modification : champs préremplis, puis mise à jour de la même recette', async () => {
    let id = '';
    act(() => {
      id = useRecipesStore.getState().addCustomRecipe('A', {
        title: 'Avant',
        category: 'dessert',
        difficulty: 'moyen',
        durationMin: 20,
        servings: 4,
        image: '',
        ingredients: [{ name: 'Sucre', quantity: 100, unit: 'g' }],
        steps: ['Cuire'],
      });
    });
    const onDone = jest.fn();
    const tree = render(<RecipeFormScreen recipeId={id} onDone={onDone} />);
    expect(field(tree, 'Titre').props.value).toBe('Avant');

    type(tree, 'Titre', 'Après');
    await press(tree, 'Enregistrer les modifications');
    expect(selectCustomRecipes('A')(useRecipesStore.getState())).toHaveLength(1);
    expect(selectCustomRecipes('A')(useRecipesStore.getState())[0]).toMatchObject({ id, title: 'Après', category: 'dessert' });
    expect(onDone).toHaveBeenCalledWith(id);
  });

  it('recette à modifier introuvable : message clair', () => {
    const tree = render(<RecipeFormScreen recipeId="u-0" onDone={jest.fn()} />);
    expect(text(tree)).toContain('Recette introuvable');
  });
});
