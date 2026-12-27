import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useCurrentUserId } from '@/hooks/useCurrentUserId';
import AppTabs from './AppTabs';
import AuthStack from './AuthStack';
import { ProfilePlaceholder, ScanPlaceholder } from './placeholders';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const currentUserId = useCurrentUserId();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {currentUserId === null ? (
        // Flux public : pas de session.
        <Stack.Screen name="Auth" component={AuthStack} />
      ) : (
        // Flux privé : les écrans publics n'existent plus, déconnexion = retour automatique à Auth.
        <>
          <Stack.Screen name="App" component={AppTabs} />
          <Stack.Screen
            name="Scan"
            component={ScanPlaceholder}
            options={{ presentation: 'modal', headerShown: true, title: 'Scanner un QR code' }}
          />
          <Stack.Screen name="Profile" component={ProfilePlaceholder} options={{ headerShown: true, title: 'Profil' }} />
        </>
      )}
    </Stack.Navigator>
  );
}
