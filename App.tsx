// APP DE TEST TEMPORAIRE (branche test/... uniquement, ne jamais fusionner).
import { useEffect, useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, Switch, Text, View } from 'react-native';
import BootSplash from 'react-native-bootsplash';
import { useCatalogBootstrap } from '@/hooks/useCatalogBootstrap';
import { useHydrated } from '@/hooks/useHydrated';
import { setSimulateErrors } from '@/repositories/recipeRepository';
import LoginScreen from '@/screens/LoginScreen';
import RegisterScreen from '@/screens/RegisterScreen';
import { useAuthStore } from '@/store/useAuthStore';
import { useRecipesStore } from '@/store/useRecipesStore';

function PrivateArea() {
  useCatalogBootstrap(); // même appel que dans AppTabs
  const logout = useAuthStore((s) => s.logout);
  const currentUserId = useAuthStore((s) => s.currentUserId);
  const status = useRecipesStore((s) => s.status);
  const error = useRecipesStore((s) => s.error);
  const size = useRecipesStore((s) => s.catalog.length);
  const daily = useRecipesStore((s) => s.dailyRecipe?.title ?? '—');
  const retry = useRecipesStore((s) => s.retry);
  const [simulate, setSimulate] = useState(false);

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
      <Text style={{ fontSize: 18, fontWeight: '700' }}>PARTIE PRIVÉE ({currentUserId})</Text>
      <Text>status = {status} | catalogue = {size} | recette du jour = {daily}</Text>
      {error ? <Text style={{ color: '#c62828' }}>Erreur : {error}</Text> : null}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text>Simuler des erreurs</Text>
        <Switch value={simulate} onValueChange={(v) => { setSimulate(v); setSimulateErrors(v); }} />
      </View>
      <Pressable onPress={() => void retry()} style={{ backgroundColor: '#e65100', padding: 12, borderRadius: 8 }}>
        <Text style={{ color: '#fff' }}>retry()</Text>
      </Pressable>
      <Pressable onPress={logout} style={{ backgroundColor: '#555', padding: 12, borderRadius: 8 }}>
        <Text style={{ color: '#fff' }}>Se déconnecter</Text>
      </Pressable>
    </ScrollView>
  );
}

export default function App() {
  const hydrated = useHydrated();
  const currentUserId = useAuthStore((s) => s.currentUserId);
  const [screen, setScreen] = useState<'register' | 'login'>('login');

  useEffect(() => {
    if (hydrated) void BootSplash.hide({ fade: true });
  }, [hydrated]);

  if (!hydrated) return null;

  return (
    <SafeAreaView style={{ flex: 1 }}>
      {currentUserId ? (
        <PrivateArea />
      ) : screen === 'register' ? (
        <RegisterScreen onGoToLogin={() => setScreen('login')} />
      ) : (
        <LoginScreen onGoToRegister={() => setScreen('register')} />
      )}
    </SafeAreaView>
  );
}
