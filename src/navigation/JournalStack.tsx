import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { EntryDetailRoute, JournalRoute, NewEntryRoute } from './routes';
import type { JournalStackParamList } from './types';

const Stack = createNativeStackNavigator<JournalStackParamList>();

// Carnet → Nouvelle entrée → Détail de l'entrée
export default function JournalStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="Journal"
        component={JournalRoute}
        options={{ title: 'Carnet' }}
      />
      <Stack.Screen name="NewEntry" component={NewEntryRoute} options={{ title: 'Nouvelle entrée' }} />
      <Stack.Screen name="EntryDetail" component={EntryDetailRoute} options={{ title: 'Entrée du carnet' }} />
    </Stack.Navigator>
  );
}
