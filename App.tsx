// APP DE TEST TEMPORAIRE (branche test/... uniquement, ne jamais fusionner).
import { useEffect, useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, Switch, Text, View } from 'react-native';
import BootSplash from 'react-native-bootsplash';
import { useCurrentUserId } from '@/hooks/useCurrentUserId';
import { useHydrated } from '@/hooks/useHydrated';
import { setSimulateErrors } from '@/repositories/recipeRepository';
import LoginScreen from '@/screens/LoginScreen';
import RecipeDetailScreen from '@/screens/RecipeDetailScreen';
import RegisterScreen from '@/screens/RegisterScreen';
import { selectFavoriteIds, useFavoritesStore } from '@/store/useFavoritesStore';
import { useAuthStore } from '@/store/useAuthStore';

function Btn({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ backgroundColor: '#e65100', padding: 10, borderRadius: 8 }}>
      <Text style={{ color: '#fff', fontWeight: '600' }}>{title}</Text>
    </Pressable>
  );
}

function Private() {
  const userId = useCurrentUserId();
  const logout = useAuthStore((s) => s.logout);
  const favorites = useFavoritesStore(selectFavoriteIds(userId));
  const [recipeId, setRecipeId] = useState<string | null>(null);
  const [simulate, setSimulate] = useState(false);

  if (recipeId !== null) {
    return (
      <View style={{ flex: 1 }}>
        <Btn title="← Retour" onPress={() => setRecipeId(null)} />
        <RecipeDetailScreen recipeId={recipeId} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
      <Text style={{ fontSize: 16, fontWeight: '700' }}>Compte : {userId}</Text>
      <Text>Favoris de ce compte : {favorites.length === 0 ? 'aucun' : favorites.join(', ')}</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text>Simuler des erreurs</Text>
        <Switch value={simulate} onValueChange={(v) => { setSimulate(v); setSimulateErrors(v); }} />
      </View>
      <Btn title="Détail r-001 (Pâtes au thon, 2 pers.)" onPress={() => setRecipeId('r-001')} />
      <Btn title="Détail r-005 (Chili, 4 pers.)" onPress={() => setRecipeId('r-005')} />
      <Btn title="Détail 'inconnu'" onPress={() => setRecipeId('inconnu')} />
      <Btn title="Se déconnecter" onPress={logout} />
    </ScrollView>
  );
}

export default function App() {
  const hydrated = useHydrated();
  const currentUserId = useCurrentUserId();
  const [screen, setScreen] = useState<'login' | 'register'>('login');

  useEffect(() => {
    if (hydrated) void BootSplash.hide({ fade: true });
  }, [hydrated]);

  if (!hydrated) return null;

  return (
    <SafeAreaView style={{ flex: 1 }}>
      {currentUserId ? (
        <Private />
      ) : screen === 'login' ? (
        <LoginScreen onGoToRegister={() => setScreen('register')} />
      ) : (
        <RegisterScreen onGoToLogin={() => setScreen('login')} />
      )}
    </SafeAreaView>
  );
}
